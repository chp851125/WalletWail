import { fail, succeed } from './errors.ts'
import { cartLines, cartTotal, isOwned, ownedPurchases, slotsLeft } from './selectors.ts'
import type { Action, GameEnv, Purchase, State } from './types.ts'

type ShopType =
  | 'ADD_TO_CART' | 'REMOVE_FROM_CART' | 'CLEAR_CART' | 'CHECKOUT' | 'REFUND'
  | 'WISHLIST_ADD' | 'WISHLIST_REMOVE' | 'MARK_PLAYED' | 'UNMARK_PLAYED'

export type ShopAction = Extract<Action, { type: ShopType }>

const without = (list: string[], id: string) => list.filter((item) => item !== id)

function addToCart(state: State, env: GameEnv, gameId: string): State {
  if (!env.gamesById.has(gameId) || !env.pricer.priceOn(gameId, state.today)) {
    return fail(state, 'INVALID_ITEM')
  }
  if (isOwned(state, gameId)) return fail(state, 'ALREADY_OWNED')
  if (state.cart.includes(gameId)) return fail(state, 'ALREADY_IN_CART')
  return succeed(state, { cart: [...state.cart, gameId] })
}

// 以今天價格結帳，全有或全無
function checkout(state: State, env: GameEnv): State {
  const { cart, today, wallet } = state
  if (cart.length === 0) return fail(state, 'EMPTY_CART')
  const lines = cartLines(state, env)
  if (lines.length !== cart.length || cart.some((id) => isOwned(state, id))) {
    return fail(state, 'INVALID_ITEM')
  }
  const slots = slotsLeft(state)
  if (slots !== null && cart.length > slots) return fail(state, 'OVER_LIMIT')
  const total = cartTotal(state, env)
  if (wallet !== null && total > wallet) return fail(state, 'INSUFFICIENT_FUNDS')
  const bought = lines.map((line): Purchase => {
    const wished = state.wishlist.find((w) => w.gameId === line.gameId)
    return {
      ...line,
      day: today,
      wasHistoricalLow: env.pricer.isHistoricalLow(line.gameId, today),
      lowestBefore: env.pricer.lowestUntil(line.gameId, today)!.price,
      ...(wished && { fromWishlistDay: wished.addedDay }),
    }
  })
  return succeed(state, {
    wallet: wallet === null ? null : wallet - total,
    cart: [],
    wishlist: state.wishlist.filter((w) => !cart.includes(w.gameId)),
    purchases: [...state.purchases, ...bought],
  })
}

function refund(state: State, env: GameEnv, gameId: string): State {
  const current = ownedPurchases(state).find((p) => p.gameId === gameId)
  if (!current) return fail(state, 'NOT_OWNED')
  const { windowDays, oncePerGame } = env.meta.refund
  const used = state.purchases.some((p) => p.gameId === gameId && p.refundedDay !== undefined)
  if (oncePerGame && used) return fail(state, 'REFUND_USED')
  if (state.today - current.day > windowDays) return fail(state, 'REFUND_EXPIRED')
  return succeed(state, {
    wallet: state.wallet === null ? null : state.wallet + current.price,
    purchases: state.purchases.map((p) =>
      p === current ? { ...p, refundedDay: state.today } : p,
    ),
    played: without(state.played, gameId),
  })
}

export function shopReducer(state: State, action: ShopAction, env: GameEnv): State {
  switch (action.type) {
    case 'ADD_TO_CART':
      return addToCart(state, env, action.gameId)
    case 'REMOVE_FROM_CART':
      if (!state.cart.includes(action.gameId)) return fail(state, 'NOT_IN_CART')
      return succeed(state, { cart: without(state.cart, action.gameId) })
    case 'CLEAR_CART':
      return succeed(state, { cart: [] })
    case 'CHECKOUT':
      return checkout(state, env)
    case 'REFUND':
      return refund(state, env, action.gameId)
    case 'WISHLIST_ADD': {
      const { gameId } = action
      if (!env.gamesById.has(gameId)) return fail(state, 'INVALID_ITEM')
      if (isOwned(state, gameId)) return fail(state, 'ALREADY_OWNED')
      if (state.wishlist.some((w) => w.gameId === gameId)) {
        return fail(state, 'ALREADY_IN_WISHLIST')
      }
      return succeed(state, {
        wishlist: [...state.wishlist, { gameId, addedDay: state.today }],
      })
    }
    case 'WISHLIST_REMOVE': {
      const wishlist = state.wishlist.filter((w) => w.gameId !== action.gameId)
      if (wishlist.length === state.wishlist.length) return fail(state, 'NOT_IN_WISHLIST')
      return succeed(state, { wishlist })
    }
    case 'MARK_PLAYED':
    case 'UNMARK_PLAYED': {
      if (!isOwned(state, action.gameId)) return fail(state, 'NOT_OWNED')
      const rest = without(state.played, action.gameId)
      return succeed(state, {
        played: action.type === 'MARK_PLAYED' ? [...rest, action.gameId] : rest,
      })
    }
  }
}
