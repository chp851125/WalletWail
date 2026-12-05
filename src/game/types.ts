import type { Game, Meta } from '../data/types.ts'
import { createPricer, type DiscountSource, type Pricer } from '../engine/pricing.ts'

export interface GameEnv {
  gamesById: Map<string, Game>
  meta: Meta
  pricer: Pricer
}

export function createEnv(games: Game[], meta: Meta, seed: string, startDay: number): GameEnv {
  return {
    gamesById: new Map(games.map((g) => [g.id, g])),
    meta,
    pricer: createPricer(games, meta, seed, startDay),
  }
}

export type Phase = 'setup' | 'playing' | 'ended'
export type Mode = 'unlimited' | 'custom' | 'default' | 'limited'

export interface Run {
  seed: string
  days: number | null
  startDay: number
  mode: Mode
  limitCount?: number
  // 無限金錢為 null
  startMoney: number | null
  // 開局選的局長；延長不改它，同種子重玩靠它算回同一個起始日
  initialDays: number | null
}

export interface Purchase {
  gameId: string
  day: number
  price: number
  basePrice: number
  discount: number
  source: DiscountSource
  eventId?: string
  wasHistoricalLow: boolean
  lowestBefore: number
  fromWishlistDay?: number
  refundedDay?: number
}

export interface WishlistItem {
  gameId: string
  addedDay: number
}

export type ErrorCode =
  | 'INVALID_PHASE'
  | 'NO_ENV'
  | 'INVALID_SEED'
  | 'INVALID_DAYS'
  | 'INVALID_MONEY'
  | 'INVALID_LIMIT'
  | 'RUN_EXPIRED'
  | 'NOT_EXPIRED'
  | 'INVALID_EXTEND'
  | 'INVALID_ITEM'
  | 'ALREADY_OWNED'
  | 'ALREADY_IN_CART'
  | 'NOT_IN_CART'
  | 'EMPTY_CART'
  | 'OVER_LIMIT'
  | 'INSUFFICIENT_FUNDS'
  | 'NOT_OWNED'
  | 'REFUND_USED'
  | 'REFUND_EXPIRED'
  | 'ALREADY_IN_WISHLIST'
  | 'NOT_IN_WISHLIST'

export interface GameError {
  code: ErrorCode
  message: string
}

export interface Settings {
  showAdult: boolean
}

export interface State {
  phase: Phase
  run: Run | null
  today: number
  expired: boolean
  settledDay?: number
  wallet: number | null
  cart: string[]
  wishlist: WishlistItem[]
  purchases: Purchase[]
  played: string[]
  settings: Settings
  lastError: GameError | null
}

export type Action =
  | {
      type: 'START_RUN'
      seed: string
      days: number | null
      mode: Mode
      money?: number
      limitCount?: number
    }
  | { type: 'NEXT_DAY' }
  | { type: 'EXTEND_RUN'; days: number }
  | { type: 'SETTLE' }
  | { type: 'ADD_TO_CART'; gameId: string }
  | { type: 'REMOVE_FROM_CART'; gameId: string }
  | { type: 'CLEAR_CART' }
  | { type: 'CHECKOUT' }
  | { type: 'REFUND'; gameId: string }
  | { type: 'WISHLIST_ADD'; gameId: string }
  | { type: 'WISHLIST_REMOVE'; gameId: string }
  | { type: 'MARK_PLAYED'; gameId: string }
  | { type: 'UNMARK_PLAYED'; gameId: string }
  | { type: 'SET_SHOW_ADULT'; value: boolean }
  | { type: 'RESET' }
  | { type: 'CLEAR_ERROR' }
