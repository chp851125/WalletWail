import type { Meta } from '../data/types.ts'
import { eventInstances, toDay } from '../engine/calendar.ts'
import type { DiscountSource } from '../engine/pricing.ts'
import { ownedPurchases } from '../game/index.ts'
import type { StoreCtx } from './visibility.ts'

export type HistoryRange = 'all' | 90 | 30

export interface History {
  fromDay: number
  toDay: number
  days: number[]
  prices: number[]
  discounts: number[]
  sources: DiscountSource[]
  eventIds: (string | undefined)[]
}

export interface SalePeriod {
  startDay: number
  endDay: number
  maxDiscount: number
  minPrice: number
  source: DiscountSource
  eventId?: string
}

export function historyOf(ctx: StoreCtx, gameId: string, range: HistoryRange): History {
  const { env, state } = ctx
  const game = env.gamesById.get(gameId)!
  let fromDay = Math.max(toDay(game.releaseDate), state.run!.startDay - env.meta.preHistoryDays)
  if (range !== 'all') fromDay = Math.max(fromDay, state.today - range + 1)
  const h: History = {
    fromDay, toDay: state.today, days: [], prices: [], discounts: [], sources: [], eventIds: [],
  }
  for (let day = fromDay; day <= state.today; day++) {
    const info = env.pricer.priceOn(gameId, day)
    if (!info) continue
    h.days.push(day)
    h.prices.push(info.price)
    h.discounts.push(info.discount)
    h.sources.push(info.source)
    h.eventIds.push(info.eventId)
  }
  return h
}

export function salePeriods(h: History): SalePeriod[] {
  const out: SalePeriod[] = []
  let cur: SalePeriod | null = null
  let prevDay = -Infinity
  h.days.forEach((day, i) => {
    const discount = h.discounts[i]
    if (discount <= 0) {
      cur = null
    } else if (cur && day === prevDay + 1) {
      cur.endDay = day
      cur.minPrice = Math.min(cur.minPrice, h.prices[i])
      if (discount > cur.maxDiscount) {
        cur.maxDiscount = discount
        cur.source = h.sources[i]
        cur.eventId = h.eventIds[i]
      }
    } else {
      cur = {
        startDay: day, endDay: day, maxDiscount: discount, minPrice: h.prices[i],
        source: h.sources[i], eventId: h.eventIds[i],
      }
      out.push(cur)
    }
    prevDay = day
  })
  return out
}

export function sourceLabel(source: DiscountSource, eventId: string | undefined, meta: Meta): string {
  switch (source) {
    case 'weekly': return '平日特賣'
    case 'event': return meta.events.find((e) => e.id === eventId)?.zh ?? '節日特賣'
    case 'flash': return '每日閃購'
    case 'guarantee': return '特賣'
    default: return '原價'
  }
}

export function priceStats(ctx: StoreCtx, gameId: string) {
  const { env, state } = ctx
  const { pricer, gamesById } = env
  const h = historyOf(ctx, gameId, 'all')
  const periods = salePeriods(h)
  const now = pricer.priceOn(gameId, state.today)!
  const lowest = pricer.lowestUntil(gameId, state.today)!
  const total = h.days.length
  const saleDays = h.discounts.filter((d) => d > 0).length
  const withAgo = (p: SalePeriod) => ({ ...p, daysAgo: state.today - p.endDay })

  const last = periods[periods.length - 1]
  const currentSale = last && last.endDay === state.today ? withAgo(last) : null
  const ended = currentSale ? periods.slice(0, -1) : periods
  const lastEnded = ended[ended.length - 1]
  const lastSale = lastEnded ? withAgo(lastEnded) : null

  let deepest: SalePeriod | null = null
  for (const p of periods) if (!deepest || p.maxDiscount > deepest.maxDiscount) deepest = p

  const bought = ownedPurchases(state).find((p) => p.gameId === gameId)
  return {
    lowest,
    basePrice: gamesById.get(gameId)!.basePrice,
    current: { price: now.price, discount: now.discount },
    avgDiscount: total === 0 ? 0 : h.discounts.reduce((a, b) => a + b, 0) / total,
    saleCount: periods.length,
    saleDayRatio: total === 0 ? 0 : saleDays / total,
    currentSale,
    lastSale,
    deepest,
    gapToLow: now.price - lowest.price,
    purchase: bought
      ? { day: bought.day, price: bought.price, wasHistoricalLow: bought.wasHistoricalLow }
      : null,
  }
}

export function eventBands(ctx: StoreCtx, fromDay: number, toDay: number) {
  return eventInstances(fromDay, toDay, ctx.env.meta).map((e) => ({
    zh: e.event.zh,
    startDay: Math.max(e.startDay, fromDay),
    endDay: Math.min(e.endDay, toDay),
    scale: e.event.scale,
  }))
}

export function purchaseMarks(ctx: StoreCtx, gameId: string, fromDay: number, toDay: number) {
  return ownedPurchases(ctx.state)
    .filter((p) => p.gameId === gameId && p.day >= fromDay && p.day <= toDay)
    .map((p) => ({ day: p.day, price: p.price }))
}
