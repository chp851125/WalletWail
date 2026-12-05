import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { toGame } from '../src/data/normalize.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { Meta } from '../src/data/types.ts'
import type { Pricer } from '../src/engine/pricing.ts'
import {
  cartLines, cartTotal, comparisonOf, createInitialState, dayIndex, daysLeft, gameReducer,
  getEnv, ownedIds, settlement, slotsLeft, stats,
  type Action, type ErrorCode, type GameEnv, type Mode, type Purchase, type State,
} from '../src/game/index.ts'

const SEED = 'WAIL-TSTA'

const readData = (file: string) => readFileSync(new URL(`../public/data/${file}`, import.meta.url))
const meta = JSON.parse(readData('meta.json').toString('utf-8').replace(/^﻿/, '')) as Meta
const games = parseTable(decodeBytes(new Uint8Array(readData('games.tsv')).buffer))
  .slice(1)
  .map((row) => toGame(row, meta))

let passed = 0
let failures = 0
function assert(ok: boolean, label: string) {
  console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${label}`)
  if (ok) passed++
  else failures++
}

const run = (state: State, ...actions: Action[]) =>
  actions.reduce((s, a) => gameReducer(s, a, getEnv(s, games, meta) ?? { meta }), state)

function start(mode: Mode, extra: { days?: number | null; money?: number; limitCount?: number } = {}) {
  const { days = null, ...rest } = extra
  return run(createInitialState(), { type: 'START_RUN', seed: SEED, days, mode, ...rest })
}

const add = (gameId: string): Action => ({ type: 'ADD_TO_CART', gameId })
const refund = (gameId: string): Action => ({ type: 'REFUND', gameId })
const buy = (state: State, ...ids: string[]) => run(state, ...ids.map(add), { type: 'CHECKOUT' })
const next = (state: State, count = 1) =>
  run(state, ...Array.from({ length: count }, (): Action => ({ type: 'NEXT_DAY' })))
const envOf = (state: State) => getEnv(state, games, meta)!

// 動作被拒絕：錯誤碼相符，且除了 lastError 以外狀態不變
function rejects(state: State, action: Action, code: ErrorCode): boolean {
  const after = run(state, action)
  return after.lastError?.code === code &&
    isDeepStrictEqual({ ...after, lastError: null }, { ...state, lastError: null })
}

// 今天已發售的遊戲，依今日價格由低到高
function market(state: State) {
  const env = envOf(state)
  return games
    .flatMap((g) => {
      const info = env.pricer.priceOn(g.id, state.today)
      return info ? [{ id: g.id, price: info.price, basePrice: g.basePrice }] : []
    })
    .sort((a, b) => a.price - b.price || a.id.localeCompare(b.id))
}

console.log('=== 開局 ===')
assert(start('unlimited').wallet === null, 'unlimited 的 wallet 為 null')
assert(start('default').wallet === 10000, 'default 的 wallet 為 10000')
assert(start('custom', { money: 500 }).wallet === 500, 'custom 下限 500 可開局')
assert(start('custom', { money: 1_000_000 }).wallet === 1_000_000, 'custom 上限 1000000 可開局')
assert(
  start('unlimited').run?.startMoney === null &&
    start('custom', { money: 500 }).run?.startMoney === 500 &&
    start('default').run?.startMoney === 10000 &&
    start('limited').run?.startMoney === 10000,
  'run.startMoney 記錄開局金額（無限金錢為 null）',
)
const limited = start('limited')
assert(limited.wallet === 10000 && limited.run?.limitCount === 10 && slotsLeft(limited) === 10,
  'limited 預設 10 款、金額 10000')
assert(limited.phase === 'playing' && limited.today === limited.run!.startDay && dayIndex(limited) === 1,
  '開局後 today = startDay、第 1 天')
const refused = (s: State, code: ErrorCode) => s.phase === 'setup' && s.lastError?.code === code
for (const money of [499, 1_000_001, 600.5, undefined]) {
  assert(refused(start('custom', { money }), 'INVALID_MONEY'), `custom 金額 ${money} 被拒絕`)
}
for (const limitCount of [0, 51]) {
  assert(refused(start('limited', { limitCount }), 'INVALID_LIMIT'), `limited 款數 ${limitCount} 被拒絕`)
}
for (const days of [9, 10.5]) {
  assert(refused(start('default', { days }), 'INVALID_DAYS'), `days = ${days} 被拒絕`)
}
assert(start('default', { days: 10 }).phase === 'playing', 'days = 10 可開局')
assert(rejects(createInitialState(), { type: 'NEXT_DAY' }, 'INVALID_PHASE'), 'setup 階段拒絕其他動作')

console.log('\n=== 購買與購物車 ===')
const base = start('default')
const [a, b] = market(base).filter((g) => g.price >= 50 && g.price <= 1000)
const prepared = run(base, { type: 'WISHLIST_ADD', gameId: a.id }, add(a.id), add(b.id))
assert(cartLines(prepared, envOf(prepared)).length === 2 &&
  cartTotal(prepared, envOf(prepared)) === a.price + b.price, 'cartLines / cartTotal 用今日價格')
assert(rejects(prepared, add(a.id), 'ALREADY_IN_CART'), '同款不能重複加入購物車')
const bought = run(prepared, { type: 'CHECKOUT' })
assert(bought.wallet === 10000 - a.price - b.price && bought.lastError === null, '購買後餘額正確')
assert(bought.cart.length === 0 && bought.wishlist.length === 0, '購物車清空、願望單自動移除')
const [pa, pb] = bought.purchases
const pricer = envOf(bought).pricer
assert(bought.purchases.length === 2 && pa.gameId === a.id && pa.price === a.price &&
  pa.basePrice === a.basePrice && pa.day === base.today && pa.fromWishlistDay === base.today &&
  pb.fromWishlistDay === undefined, 'purchases 內容正確')
assert(bought.purchases.every((p) =>
  p.wasHistoricalLow === pricer.isHistoricalLow(p.gameId, p.day) &&
  p.lowestBefore === pricer.lowestUntil(p.gameId, p.day)!.price), '史低欄位正確')
assert(rejects(bought, add(a.id), 'ALREADY_OWNED'), '已擁有不能加入購物車')
assert(rejects(bought, { type: 'WISHLIST_ADD', gameId: a.id }, 'ALREADY_OWNED'), '已擁有不能加入願望單')
assert(rejects(base, { type: 'CHECKOUT' }, 'EMPTY_CART'), '空購物車不能結帳')
const unreleased = games.find((g) => !envOf(base).pricer.priceOn(g.id, base.today))
assert(!unreleased || rejects(base, add(unreleased.id), 'INVALID_ITEM'), '未發售不能加入購物車')

const poor = start('custom', { money: 500 })
const pricey = market(poor).filter((g) => g.price > 250 && g.price <= 500).slice(0, 2)
const poorCart = run(poor, ...pricey.map((g) => add(g.id)))
assert(poorCart.cart.length === 2 && rejects(poorCart, { type: 'CHECKOUT' }, 'INSUFFICIENT_FUNDS'),
  '餘額不足整單拒絕且狀態不變')

let day = start('unlimited')
let moved: { id: string; before: number; after: number } | undefined
while (!moved) {
  const pr = envOf(day).pricer
  for (const g of market(day)) {
    const after = pr.priceOn(g.id, day.today + 1)!.price
    if (after !== g.price) moved = { id: g.id, before: g.price, after }
  }
  if (!moved) day = next(day)
}
const late = run(next(run(day, add(moved.id))), { type: 'CHECKOUT' })
assert(late.purchases[0].price === moved.after && moved.after !== moved.before,
  `隔天用新價格結帳（${moved.before} → ${moved.after}）`)

console.log('\n=== 限購 ===')
const two = start('limited', { limitCount: 2 })
const [c, d, e] = market(two)
const over = run(two, add(c.id), add(d.id), add(e.id))
assert(rejects(over, { type: 'CHECKOUT' }, 'OVER_LIMIT'), '購物車超過限購數整單拒絕')
const full = buy(two, c.id, d.id)
assert(slotsLeft(full) === 0 && rejects(run(full, add(e.id)), { type: 'CHECKOUT' }, 'OVER_LIMIT'),
  '名額用完後拒絕')
const freed = run(full, refund(c.id))
assert(slotsLeft(freed) === 1 && ownedIds(buy(freed, e.id)).includes(e.id), '退款後名額空出可再買')

console.log('\n=== 退款 ===')
const owned = buy(base, a.id)
for (const wait of [0, 3]) {
  const done = run(next(owned, wait), refund(a.id))
  assert(done.lastError === null && done.wallet === 10000 &&
    done.purchases[0].refundedDay === base.today + wait, `購買後第 ${wait} 天可退，餘額回復`)
}
assert(rejects(next(owned, 4), refund(a.id), 'REFUND_EXPIRED'), '第 4 天 REFUND_EXPIRED')
assert(rejects(base, refund(a.id), 'NOT_OWNED'), '未擁有 NOT_OWNED')
const played = run(owned, { type: 'MARK_PLAYED', gameId: a.id })
const returned = run(played, refund(a.id))
assert(played.played.includes(a.id) && returned.played.length === 0, '退款後從已玩移除')
const returnedStats = stats(returned, envOf(returned))
assert(returnedStats.ownedCount === 0 && returnedStats.spent === 0 &&
  returnedStats.refundCount === 1 && returnedStats.refundAmount === a.price &&
  returnedStats.accountValue.max === 0 && returnedStats.lowHitRate === 0 &&
  returnedStats.unplayedRatio === 0 && returnedStats.savedPct === 0, '退款不計入統計，除以零回傳 0')
const again = buy(returned, a.id)
assert(ownedIds(again).includes(a.id) && rejects(again, refund(a.id), 'REFUND_USED'),
  '退款後可再買，但不能再退（REFUND_USED）')
assert(rejects(returned, { type: 'MARK_PLAYED', gameId: a.id }, 'NOT_OWNED'), '未擁有不能標記已玩')

console.log('\n=== 時間與結算 ===')
const short = next(start('default', { days: 10 }), 9)
assert(dayIndex(short) === 10 && daysLeft(short) === 0 && !short.expired, '第 10 天尚未 expired')
const expired = next(short)
assert(expired.expired && expired.today === short.today, '第 10 天按下一天：expired 且 today 不變')
assert(rejects(expired, { type: 'NEXT_DAY' }, 'RUN_EXPIRED'), 'expired 時忽略 NEXT_DAY')
assert(buy(expired, market(expired)[0].id).purchases.length === 1, '最後一天仍可購買')
assert(rejects(expired, { type: 'EXTEND_RUN', days: 11 }, 'INVALID_EXTEND'), '延長天數需在選項內')
assert(rejects(short, { type: 'EXTEND_RUN', days: 10 }, 'NOT_EXPIRED'), '未 expired 不能延長')
const extended = run(expired, { type: 'EXTEND_RUN', days: 10 })
assert(!extended.expired && extended.today === short.today + 1 && extended.run!.days === 20 &&
  daysLeft(extended) === 9, 'EXTEND_RUN 後 today + 1')
const endless = next(start('default'), 800)
assert(!endless.expired && daysLeft(endless) === null && dayIndex(endless) === 801, '無上限永不 expired')
const settled = run(bought, { type: 'SETTLE' })
assert(settled.phase === 'ended' && settled.settledDay === bought.today, 'SETTLE 進入 ended')
const blocked: Action[] = [
  { type: 'NEXT_DAY' }, add(b.id), { type: 'CHECKOUT' }, refund(a.id), { type: 'SETTLE' },
]
assert(blocked.every((x) => rejects(settled, x, 'INVALID_PHASE')), 'SETTLE 後拒絕其他動作')
const adult = run(settled, { type: 'SET_SHOW_ADULT', value: true })
assert(adult.settings.showAdult && adult.lastError === null, 'ended 可切換成人向開關')
const wiped = run(adult, { type: 'RESET' })
assert(isDeepStrictEqual(wiped, { ...createInitialState(), settings: { showAdult: true } }),
  'RESET 清空玩家狀態但保留 showAdult')

const failed = [createInitialState(), bought, settled].map((s) =>
  ({ ...s, lastError: { code: 'EMPTY_CART' as const, message: 'x' } }))
assert(failed.every((s) =>
  isDeepStrictEqual(gameReducer(s, { type: 'CLEAR_ERROR' }, null), { ...s, lastError: null })),
  'CLEAR_ERROR 任何 phase 只清除 lastError')

console.log('\n=== 無限金錢 ===')
const rich = start('unlimited')
const richBought = buy(rich, a.id, b.id)
assert(richBought.wallet === null && stats(richBought, envOf(richBought)).spent === a.price + b.price,
  'wallet 維持 null，仍累計 spent')
assert(run(richBought, refund(a.id)).wallet === null, '退款後 wallet 仍為 null')

console.log('\n=== 手算案例（固定價格）===')
// A：原價 1000、600 買、現價 500、史低 400；B：原價 500、300 買、現價 450、史低 300；C：已退款
const fixed: Record<string, [current: number, lowest: number]> = {
  A: [500, 400], B: [450, 300], C: [100, 100],
}
const fakeEnv: GameEnv = {
  meta,
  gamesById: new Map(),
  pricer: {
    priceOn: (id: string) => ({ price: fixed[id][0], discount: 0, source: 'none' }),
    lowestUntil: (id: string) => ({ price: fixed[id][1], day: 0, discount: 0 }),
  } as unknown as Pricer,
}
const record = (gameId: string, basePrice: number, price: number, low: boolean): Purchase => ({
  gameId, day: 100, price, basePrice, discount: 0, source: 'none',
  wasHistoricalLow: low, lowestBefore: price,
})
const manual: State = {
  ...createInitialState(),
  phase: 'playing',
  run: { seed: SEED, days: 30, startDay: 100, mode: 'unlimited', startMoney: null, initialDays: 30 },
  today: 110,
  purchases: [
    record('A', 1000, 600, false),
    record('B', 500, 300, true),
    { ...record('C', 200, 100, true), refundedDay: 101 },
  ],
  played: ['B'],
}
assert(isDeepStrictEqual(comparisonOf(manual.purchases[0], fakeEnv, 110), {
  paid: 600, current: 500, lowest: 400, vsCurrent: 100, vsLowest: 200, heldDays: 10, verdict: 'later',
}), 'comparisonOf：晚買更划算')
assert(comparisonOf(manual.purchases[1], fakeEnv, 110).verdict === 'earlier', 'comparisonOf：早買賺到')
assert(comparisonOf(record('C', 200, 100, true), fakeEnv, 110).verdict === 'same', 'comparisonOf：相同')
assert(isDeepStrictEqual(stats(manual, fakeEnv), {
  ownedCount: 2, spent: 900, refundCount: 1, refundAmount: 100, savedAmount: 600, savedPct: 40,
  lowHitCount: 1, lowHitRate: 0.5, unplayedRatio: 0.5,
  accountValue: { max: 1500, min: 700, paid: 900, savedVsMax: 600, gapToMin: 200 },
}), 'stats 與手算一致')
const report = settlement(manual, fakeEnv)
assert(report.owned.length === 2 && report.owned[0].comparison.vsCurrent === 100 &&
  report.refunded.length === 1 && report.dayIndex === 11, 'settlement 內容正確')

console.log('\n=== 可重現性 ===')
const script = () => {
  const opened = start('default', { days: 30 })
  const [x, y] = market(opened)
  const state = run(next(buy(opened, x.id, y.id), 2), refund(x.id),
    { type: 'WISHLIST_ADD', gameId: x.id }, { type: 'MARK_PLAYED', gameId: y.id })
  const final = run(next(state, 5), { type: 'SETTLE' })
  return { final, report: settlement(final, envOf(final)) }
}
assert(isDeepStrictEqual(script(), script()), '同種子同操作序列結果完全相同')

console.log(`\n通過 ${passed} 項${failures === 0 ? '，全部檢查通過' : `，失敗 ${failures} 項`}`)
process.exitCode = failures === 0 ? 0 : 1
