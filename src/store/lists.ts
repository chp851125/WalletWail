import { ratingRank } from '../data/rating.ts'
import type { Game } from '../data/types.ts'
import {
  cartLines, cartTotal, ownedPurchases, slotsLeft, type Purchase,
} from '../game/index.ts'
import { lowStatus, ownershipInfo } from './detail.ts'
import { matchesQuery } from './filters.ts'
import { compareId, isVisible, type StoreCtx } from './visibility.ts'

export type CartIssueCode = 'EMPTY' | 'OVER_LIMIT' | 'INSUFFICIENT_FUNDS'

export function cartSummary(ctx: StoreCtx) {
  const { env, state } = ctx
  const lines = cartLines(state, env).map(({ gameId, price, discount }) => ({
    game: env.gamesById.get(gameId)!,
    price,
    discount,
    lowStatus: lowStatus(ctx, gameId),
  }))
  const total = cartTotal(state, env)
  const { wallet } = state
  const remaining = wallet === null ? null : wallet - total
  const open = slotsLeft(state)
  const left = open === null ? null : open - state.cart.length
  // 判斷順序與 reducer 的 CHECKOUT 相同
  const issues: { code: CartIssueCode; message: string }[] = []
  if (state.cart.length === 0) issues.push({ code: 'EMPTY', message: '購物車是空的' })
  if (left !== null && left < 0) {
    issues.push({ code: 'OVER_LIMIT', message: `超過限購款數，請移除 ${-left} 款` })
  }
  if (remaining !== null && remaining < 0) {
    const short = (-remaining).toLocaleString('zh-TW')
    issues.push({ code: 'INSUFFICIENT_FUNDS', message: `錢包餘額不足，還差 NT$ ${short}` })
  }
  return { lines, total, wallet, remaining, slotsLeft: left, issues }
}

export type LibrarySort = 'purchaseDay' | 'paid' | 'rating' | 'name' | 'vsCurrent' | 'vsLowest'

export interface LibraryOptions {
  query: string
  tags: string[]
  onlyRefundable: boolean
  onlyUnplayed: boolean
  sort: LibrarySort
}

export const defaultLibraryOptions: LibraryOptions = {
  query: '',
  tags: [],
  onlyRefundable: false,
  onlyUnplayed: false,
  sort: 'purchaseDay',
}

// 購買紀錄配上遊戲，成人向關閉時另外計數
function splitByVisibility({ env, state }: StoreCtx, purchases: Purchase[]) {
  const all = purchases.map((purchase) => ({
    purchase,
    game: env.gamesById.get(purchase.gameId)!,
  }))
  const visible = all.filter((r) => isVisible(r.game, state.settings.showAdult))
  return { visible, hiddenCount: all.length - visible.length }
}

export function libraryRows(ctx: StoreCtx, options: Partial<LibraryOptions> = {}) {
  const { env, state } = ctx
  const { meta } = env
  const { query, tags, onlyRefundable, onlyUnplayed, sort } = {
    ...defaultLibraryOptions,
    ...options,
  }
  const owned = ownedPurchases(state)
  const played = new Set(state.played)
  const { visible, hiddenCount } = splitByVisibility(ctx, owned)

  const rows = visible
    .filter(
      ({ game }) =>
        matchesQuery(game, query, meta) && tags.every((t) => game.tags.includes(t)),
    )
    .map(({ purchase, game }) => {
      const { comparison, refund } = ownershipInfo(ctx, game.id)!
      return {
        purchase,
        game,
        comparison,
        refund,
        played: played.has(game.id),
        lowAtPurchase: purchase.wasHistoricalLow,
      }
    })
    .filter((r) => (!onlyRefundable || r.refund.canRefund) && (!onlyUnplayed || !r.played))

  // 評價不足排在所有等級之後
  const unrated = (g: Game) =>
    Number(ratingRank(g.ratingPercent, g.reviewCount, meta) === null)
  type Row = (typeof rows)[number]
  const compare: Record<LibrarySort, (a: Row, b: Row) => number> = {
    purchaseDay: (a, b) => b.purchase.day - a.purchase.day,
    paid: (a, b) => b.purchase.price - a.purchase.price,
    rating: (a, b) =>
      unrated(a.game) - unrated(b.game) || b.game.ratingPercent - a.game.ratingPercent,
    name: (a, b) => a.game.name.localeCompare(b.game.name, 'zh-Hant'),
    vsCurrent: (a, b) => b.comparison.vsCurrent - a.comparison.vsCurrent,
    vsLowest: (a, b) => b.comparison.vsLowest - a.comparison.vsLowest,
  }
  rows.sort((a, b) => compare[sort](a, b) || compareId(a.game, b.game))

  return {
    rows,
    hiddenAdultCount: hiddenCount,
    ownedCount: owned.length,
    unplayedCount: owned.filter((p) => !played.has(p.gameId)).length,
    spent: owned.reduce((total, p) => total + p.price, 0),
  }
}

export type LibraryRow = ReturnType<typeof libraryRows>['rows'][number]

export function refundedRows(ctx: StoreCtx) {
  const refunded = ctx.state.purchases.filter((p) => p.refundedDay !== undefined)
  return splitByVisibility(ctx, refunded)
    .visible.map(({ purchase, game }) => ({
      game,
      price: purchase.price,
      purchaseDay: purchase.day,
      refundedDay: purchase.refundedDay!,
    }))
    .sort((a, b) => b.refundedDay - a.refundedDay || compareId(a.game, b.game))
}

export type WishlistSort = 'discount' | 'price' | 'gapToLow' | 'addedDay'

export function wishlistRows(ctx: StoreCtx, sort: WishlistSort = 'discount') {
  const { env, state } = ctx
  const rows = state.wishlist.flatMap(({ gameId, addedDay }) => {
    const game = env.gamesById.get(gameId)!
    if (!isVisible(game, state.settings.showAdult)) return []
    if (!env.pricer.priceOn(gameId, state.today)) return []
    const low = lowStatus(ctx, gameId)
    return [{
      game,
      addedDay,
      addedPrice: env.pricer.priceOn(gameId, addedDay)?.price ?? null,
      price: low.current.price,
      discount: low.current.discount,
      lowStatus: low,
      onSale: low.current.discount > 0,
    }]
  })
  type Row = (typeof rows)[number]
  const compare: Record<WishlistSort, (a: Row, b: Row) => number> = {
    discount: (a, b) => b.discount - a.discount,
    price: (a, b) => a.price - b.price,
    gapToLow: (a, b) => a.lowStatus.gap - b.lowStatus.gap,
    addedDay: (a, b) => b.addedDay - a.addedDay,
  }
  return rows.sort((a, b) => compare[sort](a, b) || compareId(a.game, b.game))
}

export type WishlistRow = ReturnType<typeof wishlistRows>[number]
