import type { Game } from '../data/types.ts'
import { eventsOnDay, toDay } from '../engine/calendar.ts'
import { rand } from '../engine/rng.ts'
import { ownedIds } from '../game/index.ts'
import { compareId, visibleGames, type StoreCtx } from './visibility.ts'

const MIN_SLIDES = 3
// 每日推薦權重，需由高到低
const DAILY_WEIGHTS = [
  { minPercent: 85, weight: 3 },
  { minPercent: 70, weight: 2 },
  { minPercent: 0, weight: 1 },
]

function priced({ env, state }: StoreCtx, games: Game[]) {
  return games.map((game) => ({ game, ...env.pricer.priceOn(game.id, state.today)! }))
}

export function popular(ctx: StoreCtx, n = 10): Game[] {
  return visibleGames(ctx)
    .sort((a, b) => b.reviewCount - a.reviewCount || compareId(a, b))
    .slice(0, n)
}

export function heroSlides(ctx: StoreCtx, n = 5): Game[] {
  const slides = priced(ctx, visibleGames(ctx))
    .filter((g) => g.discount > 0)
    .sort(
      (a, b) =>
        b.discount - a.discount ||
        a.game.tier.localeCompare(b.game.tier) ||
        compareId(a.game, b.game),
    )
    .slice(0, n)
    .map((g) => g.game)
  const missing = Math.min(MIN_SLIDES, n) - slides.length
  if (missing <= 0) return slides
  const fillers = popular(ctx, Infinity).filter((g) => !slides.includes(g))
  return [...slides, ...fillers.slice(0, missing)]
}

export function flashToday(ctx: StoreCtx): Game[] {
  const visible = new Map(visibleGames(ctx).map((g) => [g.id, g]))
  return ctx.env.pricer.flashDealsOn(ctx.state.today).flatMap((id) => visible.get(id) ?? [])
}

export function dailyPicks(ctx: StoreCtx, count = ctx.env.meta.dailyRecommendCount): Game[] {
  const owned = new Set(ownedIds(ctx.state))
  const pool = visibleGames(ctx)
    .filter((g) => !owned.has(g.id))
    .map((game) => ({
      game,
      weight: DAILY_WEIGHTS.find((w) => game.ratingPercent >= w.minPercent)!.weight,
    }))
  const picks: Game[] = []
  for (let i = 0; i < count && pool.length > 0; i++) {
    const total = pool.reduce((sum, c) => sum + c.weight, 0)
    let roll = rand(ctx.state.run!.seed, 'daily', ctx.state.today, i) * total
    let index = 0
    while (index < pool.length - 1 && roll >= pool[index].weight) roll -= pool[index++].weight
    picks.push(pool.splice(index, 1)[0].game)
  }
  return picks
}

export function bonePicks(ctx: StoreCtx, n = 10): Game[] {
  const { bone } = ctx.env.meta.pricing.levels
  return priced(ctx, visibleGames(ctx))
    .filter((g) => g.discount >= bone)
    .sort((a, b) => b.discount - a.discount || a.price - b.price || compareId(a.game, b.game))
    .slice(0, n)
    .map((g) => g.game)
}

export function newReleases(ctx: StoreCtx, n = 10): Game[] {
  const from = ctx.state.today - ctx.env.meta.newRelease.showcaseDays
  return visibleGames(ctx)
    .filter((g) => toDay(g.releaseDate) >= from)
    .sort((a, b) => toDay(b.releaseDate) - toDay(a.releaseDate) || compareId(a, b))
    .slice(0, n)
}

export function activeEvents({ env, state }: StoreCtx): { zh: string; daysLeft: number }[] {
  return eventsOnDay(state.today, env.meta).map(({ event, endDay }) => ({
    zh: event.zh,
    daysLeft: endDay - state.today,
  }))
}
