import type { DiscountSource } from '../engine/pricing.ts'
import type { GameEnv, Purchase, State } from './types.ts'

export interface CartLine {
  gameId: string
  price: number
  basePrice: number
  discount: number
  source: DiscountSource
  eventId?: string
}

export interface Comparison {
  paid: number
  current: number
  lowest: number
  vsCurrent: number
  vsLowest: number
  heldDays: number
  verdict: 'later' | 'earlier' | 'same'
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
const ratio = (part: number, whole: number) => (whole === 0 ? 0 : part / whole)

export function ownedPurchases(state: State): Purchase[] {
  return state.purchases.filter((p) => p.refundedDay === undefined)
}

export function ownedIds(state: State): string[] {
  return ownedPurchases(state).map((p) => p.gameId)
}

export function isOwned(state: State, gameId: string): boolean {
  return ownedIds(state).includes(gameId)
}

// 開局當天為第 1 天；尚未開局為 0
export function dayIndex(state: State): number {
  return state.run ? state.today - state.run.startDay + 1 : 0
}

// 不含今天的剩餘天數
export function daysLeft(state: State): number | null {
  const days = state.run?.days
  return days == null ? null : days - dayIndex(state)
}

export function slotsLeft(state: State): number | null {
  if (state.run?.mode !== 'limited' || state.run.limitCount === undefined) return null
  return state.run.limitCount - ownedPurchases(state).length
}

// 未發售的項目不列入
export function cartLines(state: State, env: GameEnv): CartLine[] {
  return state.cart.flatMap((gameId): CartLine[] => {
    const game = env.gamesById.get(gameId)
    const info = game && env.pricer.priceOn(gameId, state.today)
    return info ? [{ gameId, basePrice: game.basePrice, ...info }] : []
  })
}

export function cartTotal(state: State, env: GameEnv): number {
  return sum(cartLines(state, env).map((line) => line.price))
}

export function comparisonOf(purchase: Purchase, env: GameEnv, today: number): Comparison {
  const current = env.pricer.priceOn(purchase.gameId, today)!.price
  const lowest = env.pricer.lowestUntil(purchase.gameId, today)!.price
  const paid = purchase.price
  return {
    paid,
    current,
    lowest,
    vsCurrent: paid - current,
    vsLowest: paid - lowest,
    heldDays: today - purchase.day,
    verdict: current < paid ? 'later' : current > paid ? 'earlier' : 'same',
  }
}

// savedPct 為 0–100；lowHitRate、unplayedRatio 為 0–1
export function stats(state: State, env: GameEnv) {
  const owned = ownedPurchases(state)
  const refunded = state.purchases.filter((p) => p.refundedDay !== undefined)
  const spent = sum(owned.map((p) => p.price))
  const max = sum(owned.map((p) => p.basePrice))
  const min = sum(owned.map((p) => env.pricer.lowestUntil(p.gameId, state.today)!.price))
  const lowHitCount = owned.filter((p) => p.wasHistoricalLow).length
  const unplayed = owned.filter((p) => !state.played.includes(p.gameId)).length
  return {
    ownedCount: owned.length,
    spent,
    refundCount: refunded.length,
    refundAmount: sum(refunded.map((p) => p.price)),
    savedAmount: max - spent,
    savedPct: ratio(max - spent, max) * 100,
    lowHitCount,
    lowHitRate: ratio(lowHitCount, owned.length),
    unplayedRatio: ratio(unplayed, owned.length),
    accountValue: { max, min, paid: spent, savedVsMax: max - spent, gapToMin: spent - min },
  }
}

export type Stats = ReturnType<typeof stats>

export function settlement(state: State, env: GameEnv) {
  return {
    owned: ownedPurchases(state).map((p) => ({
      ...p,
      comparison: comparisonOf(p, env, state.today),
    })),
    refunded: state.purchases.filter((p) => p.refundedDay !== undefined),
    stats: stats(state, env),
    dayIndex: dayIndex(state),
  }
}

export type Settlement = ReturnType<typeof settlement>
