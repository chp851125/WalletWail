import type { Game } from '../data/types.ts'
import { comparisonOf, ownedPurchases } from '../game/index.ts'
import type { StoreCtx } from './visibility.ts'

export type LowStatus = 'low' | 'near' | 'none'

// 只接受已發售的遊戲
export function lowStatus({ env, state }: StoreCtx, gameId: string) {
  const { pricer, meta } = env
  const { price, discount } = pricer.priceOn(gameId, state.today)!
  const lowest = pricer.lowestUntil(gameId, state.today)!
  let status: LowStatus = 'none'
  if (pricer.isHistoricalLow(gameId, state.today)) status = 'low'
  else if (discount > 0 && price <= lowest.price * meta.pricing.nearLowRatio) status = 'near'
  return { status, lowest, current: { price, discount }, gap: price - lowest.price }
}

export interface RefundInfo {
  canRefund: boolean
  daysLeft: number
  reason?: string
}

export function ownershipInfo({ env, state }: StoreCtx, gameId: string) {
  const purchase = ownedPurchases(state).find((p) => p.gameId === gameId)
  if (!purchase) return null
  const { windowDays, oncePerGame } = env.meta.refund
  const daysLeft = windowDays - (state.today - purchase.day)
  const used =
    oncePerGame &&
    state.purchases.some((p) => p.gameId === gameId && p.refundedDay !== undefined)
  const reason = used ? '同款只能退款一次' : daysLeft < 0 ? '已超過退款期限' : undefined
  const refund: RefundInfo = { canRefund: !reason, daysLeft, ...(reason && { reason }) }
  return { purchase, comparison: comparisonOf(purchase, env, state.today), refund }
}

export function relationLabel(game: Game): string | null {
  if (game.entryType === 'sequel') return '續作'
  if (game.entryType === 'spinoff') return '外傳'
  return null
}
