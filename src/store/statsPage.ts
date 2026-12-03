import { ratingRank } from '../data/rating.ts'
import type { Game, Tier } from '../data/types.ts'
import { ownedPurchases, stats, type Purchase } from '../game/index.ts'
import { compareId, type StoreCtx } from './visibility.ts'

// 本檔一律計入全部擁有的遊戲，不套用成人向過濾
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
const ratio = (part: number, whole: number) => (whole === 0 ? 0 : part / whole)

const TIERS: Tier[] = ['A', 'B', 'C', 'D', 'E']
const UNRATED = { id: 'unrated', zh: '評價不足' }
const TOP_TAGS = 6

const DISCOUNT_BANDS: { label: string; min: number }[] = [
  { label: '原價', min: 0 },
  { label: '1–49%', min: 1 },
  { label: '50–79%', min: 50 },
  { label: '80% 以上', min: 80 },
]

const ownedEntries = ({ env, state }: StoreCtx) =>
  ownedPurchases(state).map((purchase) => ({ purchase, game: env.gamesById.get(purchase.gameId)! }))

export interface PricedGame {
  game: Game
  price: number
}

export function overview(ctx: StoreCtx) {
  const base = stats(ctx.state, ctx.env)
  const entries = ownedEntries(ctx)
  const byPrice = [...entries].sort(
    (a, b) => b.purchase.price - a.purchase.price || compareId(a.game, b.game),
  )
  const pick = (e: (typeof entries)[number] | undefined): PricedGame | null =>
    e ? { game: e.game, price: e.purchase.price } : null
  return {
    ...base,
    avgDiscountPct: ratio(base.savedAmount, base.accountValue.max) * 100,
    avgPaid: ratio(base.spent, base.ownedCount),
    costPerHour: ratio(base.spent, sum(entries.map((e) => e.game.playHours))),
    priciest: pick(byPrice[0]),
    cheapest: pick(byPrice[byPrice.length - 1]),
    refund: { count: base.refundCount, amount: base.refundAmount },
    unplayedCount: entries.filter((e) => !ctx.state.played.includes(e.game.id)).length,
  }
}

export function accountValueBar(ctx: StoreCtx) {
  const { min, paid, max } = stats(ctx.state, ctx.env).accountValue
  const paidPos = max === min ? 0.5 : Math.min(1, Math.max(0, (paid - min) / (max - min)))
  return { min, paid, max, paidPos }
}

export interface SpendingDay {
  day: number
  bought: number
  refunded: number
  cumulative: number
}

export function spendingSeries({ state }: StoreCtx): SpendingDay[] {
  const out: SpendingDay[] = []
  const priceSum = (list: Purchase[]) => sum(list.map((p) => p.price))
  let cumulative = 0
  for (let day = state.run!.startDay; day <= state.today; day++) {
    const bought = priceSum(state.purchases.filter((p) => p.day === day))
    const refunded = priceSum(state.purchases.filter((p) => p.refundedDay === day))
    cumulative += bought - refunded
    out.push({ day, bought, refunded, cumulative })
  }
  return out
}

export function distributions(ctx: StoreCtx) {
  const { meta } = ctx.env
  const entries = ownedEntries(ctx)

  const byTier = TIERS.map((tier) => {
    const list = entries.filter((e) => e.game.tier === tier)
    return {
      tier,
      label: meta.tiers[tier],
      count: list.length,
      spent: sum(list.map((e) => e.purchase.price)),
    }
  })

  const ranks = entries.map((e) => ratingRank(e.game.ratingPercent, e.game.reviewCount, meta))
  const byRating = meta.ratingLevels.map((level, i) => ({
    id: level.id,
    zh: level.zh,
    count: ranks.filter((r) => r === i).length,
  }))
  // 有評價不足的遊戲才多一列，讓加總等於擁有數
  const unrated = ranks.filter((r) => r === null).length
  if (unrated > 0) byRating.push({ ...UNRATED, count: unrated })

  const byDiscount = DISCOUNT_BANDS.map(({ label, min }, i) => {
    const next = DISCOUNT_BANDS[i + 1]?.min ?? Infinity
    return {
      label,
      count: entries.filter((e) => e.purchase.discount >= min && e.purchase.discount < next).length,
    }
  })

  // 同數量依 meta.tags 的順序
  const byTag = Object.entries(meta.tags)
    .map(([tag, zh]) => ({ tag, zh, count: entries.filter((e) => e.game.tags.includes(tag)).length }))
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, TOP_TAGS)

  return { byTier, byRating, byDiscount, byTag }
}
