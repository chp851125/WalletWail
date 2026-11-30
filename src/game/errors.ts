import type { ErrorCode, State } from './types.ts'

const MESSAGES: Record<ErrorCode, string> = {
  INVALID_PHASE: '目前階段無法執行這個動作',
  NO_ENV: '遊戲資料尚未就緒',
  INVALID_SEED: '局種子格式錯誤（應為 WAIL-XXXX）',
  INVALID_DAYS: '局長天數不符合限制',
  INVALID_MONEY: '自訂金額超出範圍',
  INVALID_LIMIT: '限購款數超出範圍',
  RUN_EXPIRED: '天數已到，請延長或結算',
  NOT_EXPIRED: '天數還沒到，不需要延長',
  INVALID_EXTEND: '沒有這個延長天數選項',
  INVALID_ITEM: '這款遊戲目前無法購買或加入',
  ALREADY_OWNED: '你已經擁有這款遊戲',
  ALREADY_IN_CART: '購物車裡已經有這款遊戲',
  NOT_IN_CART: '購物車裡沒有這款遊戲',
  EMPTY_CART: '購物車是空的',
  OVER_LIMIT: '超過限購款數',
  INSUFFICIENT_FUNDS: '錢包餘額不足',
  NOT_OWNED: '你沒有擁有這款遊戲',
  REFUND_USED: '這款遊戲已經退款過，不能再退',
  REFUND_EXPIRED: '已超過退款期限',
  ALREADY_IN_WISHLIST: '願望單裡已經有這款遊戲',
  NOT_IN_WISHLIST: '願望單裡沒有這款遊戲',
}

export function fail(state: State, code: ErrorCode): State {
  return { ...state, lastError: { code, message: MESSAGES[code] } }
}

export function succeed(state: State, patch: Partial<State> = {}): State {
  return { ...state, ...patch, lastError: null }
}
