import { ratingRank } from '../data/rating.ts'
import type { AchievementMetric, AchievementRoute, Game } from '../data/types.ts'
import { eventsOnDay, toDay } from '../engine/calendar.ts'
import { ownedPurchases, type Purchase } from '../game/index.ts'
import { seriesMembers, seriesRoot } from './series.ts'
import { isAdult, type StoreCtx } from './visibility.ts'

export type TierLevel = 0 | 1 | 2 | 3

export interface Achievement {
  id: string
  zh: string
  desc: string
  value: number | null
  tier: TierLevel
  tierName: string
  nextThreshold: number | null
  progress: number
  evaluable: boolean
}

export type Unlocked = Pick<Achievement, 'id' | 'zh' | 'tier' | 'tierName'>

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
const meets = (value: number, threshold: number, direction: AchievementRoute['direction']) =>
  direction === 'gte' ? value >= threshold : value <= threshold

export function tierOf(
  value: number,
  thresholds: readonly number[],
  direction: AchievementRoute['direction'],
): TierLevel {
  return thresholds.filter((t) => meets(value, t, direction)).length as TierLevel
}

function peakOwned({ state }: StoreCtx): number {
  let peak = 0
  for (let day = state.run!.startDay; day <= state.today; day++) {
    const held = state.purchases.filter(
      (p) => p.day <= day && (p.refundedDay === undefined || p.refundedDay > day),
    ).length
    peak = Math.max(peak, held)
  }
  return peak
}

const maxInWindow = (days: number[], span: number) =>
  Math.max(0, ...days.map((from) => days.filter((d) => d >= from && d < from + span).length))

function droppedAfter({ env, state }: StoreCtx, purchase: Purchase): boolean {
  const { days, ratio } = env.meta.achievements.rules.priceDrop
  const last = Math.min(purchase.day + days, state.today)
  for (let day = purchase.day + 1; day <= last; day++) {
    if (env.pricer.priceOn(purchase.gameId, day)!.price <= purchase.price * ratio) return true
  }
  return false
}

function rebuyCheaper(purchases: Purchase[]): number {
  return purchases.filter((p, i) => {
    if (p.refundedDay === undefined) return false
    const again = purchases.slice(i + 1).find((q) => q.gameId === p.gameId)
    return again !== undefined && again.price < p.price
  }).length
}

// 只需檢查含有擁有遊戲的系列
function completeSeries({ env, state }: StoreCtx, owned: Game[]): number {
  const ownedSet = new Set(owned.map((g) => g.id))
  const roots = new Set(owned.map((g) => seriesRoot(g.id, env.gamesById)))
  return [...roots].filter((root) => {
    const released = seriesMembers(root, env.gamesById).filter(
      (g) => toDay(g.releaseDate) <= state.today,
    )
    return released.length >= 2 && released.every((g) => ownedSet.has(g.id))
  }).length
}

// 起始金額 = 目前餘額 + 未退款的花費
function balancePct({ state }: StoreCtx): number | null {
  if (state.phase !== 'ended' || state.run!.mode === 'unlimited' || state.wallet === null) {
    return null
  }
  if (state.wallet === 0) return 0
  const start = state.wallet + sum(ownedPurchases(state).map((p) => p.price))
  return (state.wallet / start) * 100
}

function measure(ctx: StoreCtx): Record<AchievementMetric, number | null> {
  const { env, state } = ctx
  const { meta } = env
  const { rules } = meta.achievements
  const kept = ownedPurchases(state)
  const owned = kept.map((p) => env.gamesById.get(p.gameId)!)
  const games = (test: (g: Game) => boolean) => owned.filter(test).length
  const buys = (test: (p: Purchase) => boolean) => kept.filter(test).length
  const hours = sum(owned.map((g) => g.playHours))

  return {
    peakOwned: peakOwned(ctx),
    maxIn7Days: maxInWindow(kept.map((p) => p.day), rules.burstWindowDays),
    ownedOverwhelming: games((g) => {
      const rank = ratingRank(g.ratingPercent, g.reviewCount, meta)
      return rank !== null && meta.ratingLevels[rank].id === rules.overwhelmingLevel
    }),
    costPerHour: hours > 0 ? sum(kept.map((p) => p.price)) / hours : null,
    lowBuys: buys((p) => p.wasHistoricalLow),
    deepBuys: buys((p) => p.discount >= rules.deepDiscount),
    ownedTierA: games((g) => g.tier === 'A'),
    ownedIndieGems: games(
      (g) =>
        rules.indieGem.tiers.includes(g.tier) &&
        g.ratingPercent >= rules.indieGem.minPercent &&
        g.reviewCount < rules.indieGem.belowReviews,
    ),
    fullPriceBuys: buys((p) => p.discount === 0),
    dropAfterBuy: buys((p) => droppedAfter(ctx, p)),
    refundCount: state.purchases.filter((p) => p.refundedDay !== undefined).length,
    rebuyCheaper: rebuyCheaper(state.purchases),
    wishLowBuys: buys((p) => p.fromWishlistDay !== undefined && p.wasHistoricalLow),
    festivalBuys: buys((p) => eventsOnDay(p.day, meta).length > 0),
    ownedPartyMeme: games((g) => g.tags.some((t) => rules.partyTags.includes(t))),
    ownedFlops: games((g) => g.ratingPercent < rules.flopBelowPercent),
    balancePct: balancePct(ctx),
    ownedAdult: games(isAdult),
    seriesComplete: completeSeries(ctx, owned),
  }
}

// lte 以「門檻 ÷ 目前值」表示接近程度
const progressTo = (value: number, next: number, direction: AchievementRoute['direction']) =>
  Math.min(1, Math.max(0, direction === 'gte' ? value / next : next / value))

export function evaluateAchievements(ctx: StoreCtx): Achievement[] {
  const { tierLabels, routes } = ctx.env.meta.achievements
  const values = measure(ctx)
  const ownedCount = ownedPurchases(ctx.state).length
  return routes.map((route) => {
    const enough = route.minOwned === undefined || ownedCount >= route.minOwned
    const value = enough ? values[route.metric] : null
    const tier = value === null ? 0 : tierOf(value, route.thresholds, route.direction)
    const target = route.thresholds[Math.min(tier, 2)]
    return {
      id: route.id,
      zh: route.zh,
      desc: route.desc.replace('{n}', target.toLocaleString('en-US')),
      value,
      tier,
      tierName: tier === 0 ? '' : (route.tierNames ?? tierLabels)[tier - 1],
      nextThreshold: tier === 3 ? null : target,
      progress: tier === 3 ? 1 : value === null ? 0 : progressTo(value, target, route.direction),
      evaluable: value !== null,
    }
  })
}

export function diffUnlocked(prev: Achievement[], next: Achievement[]): Unlocked[] {
  const before = new Map(prev.map((a) => [a.id, a.tier]))
  return next
    .filter((a) => a.tier > (before.get(a.id) ?? 0))
    .map(({ id, zh, tier, tierName }) => ({ id, zh, tier, tierName }))
}
