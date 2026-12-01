import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { toGame } from '../src/data/normalize.ts'
import { ratingRank } from '../src/data/rating.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { Game, Meta } from '../src/data/types.ts'
import {
  createInitialState, gameReducer, getEnv, type Action, type State,
} from '../src/game/index.ts'
import {
  cartSummary, libraryRows, refundedRows, wishlistRows,
  type LibraryRow, type LibrarySort, type WishlistRow, type WishlistSort,
} from '../src/store/lists.ts'
import { isAdult, visibleGames, type StoreCtx } from '../src/store/visibility.ts'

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
const ctxOf = (state: State): StoreCtx => ({ games, env: getEnv(state, games, meta)!, state })
const open = (mode: 'unlimited' | 'custom' | 'limited', extra: object = {}) =>
  run(createInitialState(), { type: 'START_RUN', seed: 'WAIL-TSTA', days: null, mode, ...extra })
const nextDays = (state: State, count: number) =>
  run(state, ...Array.from({ length: count }, (): Action => ({ type: 'NEXT_DAY' })))
const add = (list: Game[]): Action[] => list.map((g) => ({ type: 'ADD_TO_CART', gameId: g.id }))
const buy = (state: State, list: Game[]) => run(state, ...add(list), { type: 'CHECKOUT' })
const wish = (list: Game[]): Action[] => list.map((g) => ({ type: 'WISHLIST_ADD', gameId: g.id }))
const ids = (rows: { game: Game }[]) => rows.map((r) => r.game.id)
const codes = (state: State) => cartSummary(ctxOf(state)).issues.map((i) => i.code)

// 每一對相鄰列都符合排序鍵，同值依 id
function ordered<T extends { game: Game }>(rows: T[], compare: (a: T, b: T) => number) {
  return rows.every((row, i) => {
    if (i === 0) return true
    const prev = rows[i - 1]
    const diff = compare(prev, row)
    return diff < 0 || (diff === 0 && prev.game.id < row.game.id)
  })
}

const opened = open('unlimited')
assert(opened.phase === 'playing', '開局成功')
const available = visibleGames(ctxOf(opened))
const adults = visibleGames(
  ctxOf(run(opened, { type: 'SET_SHOW_ADULT', value: true })),
).filter(isAdult)

console.log('\n=== cartSummary ===')
assert(isDeepStrictEqual(codes(opened), ['EMPTY']), '空購物車為 EMPTY')
const carted = run(opened, ...add(available.slice(0, 5)))
const summary = cartSummary(ctxOf(carted))
assert(
  summary.lines.length === 5 &&
    summary.total === summary.lines.reduce((total, l) => total + l.price, 0),
  'total 等於各行價格加總',
)
assert(
  summary.wallet === null && summary.remaining === null && summary.slotsLeft === null &&
    summary.issues.length === 0,
  '無限金錢 remaining 為 null、無 issue',
)
const poor = run(open('custom', { money: meta.modes.custom.minMoney }), ...add(available.slice(0, 8)))
const poorSummary = cartSummary(ctxOf(poor))
assert(
  isDeepStrictEqual(codes(poor), ['INSUFFICIENT_FUNDS']) &&
    poorSummary.remaining === poor.wallet! - poorSummary.total && poorSummary.remaining < 0,
  '餘額不足出現 INSUFFICIENT_FUNDS',
)
assert(
  run(poor, { type: 'CHECKOUT' }).lastError?.code === 'INSUFFICIENT_FUNDS',
  '餘額不足與 reducer 一致',
)
const limited = open('limited', { limitCount: 2 })
const over = run(limited, ...add(available.slice(0, 3)))
assert(
  codes(over).includes('OVER_LIMIT') && cartSummary(ctxOf(over)).slotsLeft === -1,
  '限購超額出現 OVER_LIMIT',
)
assert(run(over, { type: 'CHECKOUT' }).lastError?.code === 'OVER_LIMIT', '限購與 reducer 一致')
const exact = run(limited, ...add(available.slice(0, 2)))
assert(
  cartSummary(ctxOf(exact)).slotsLeft === 0 && !codes(exact).includes('OVER_LIMIT'),
  '剛好用完名額不算超額',
)
const oneOwned = run(buy(limited, available.slice(0, 1)), ...add(available.slice(1, 2)))
assert(cartSummary(ctxOf(oneOwned)).slotsLeft === 0, 'slotsLeft 扣掉已擁有與購物車')

console.log('\n=== libraryRows ===')
const shown = run(opened, { type: 'SET_SHOW_ADULT', value: true })
const first = buy(shown, [...available.slice(0, 6), ...adults.slice(0, 2)])
const second = buy(nextDays(first, 2), available.slice(6, 10))
const third = buy(nextDays(second, 3), available.slice(10, 12))
const library = run(third, { type: 'MARK_PLAYED', gameId: available[0].id })
const ctx = ctxOf(library)
const all = libraryRows(ctx)
assert(all.rows.length === 14 && all.ownedCount === 14, '擁有 14 款')
assert(all.unplayedCount === 13, '未玩數正確')
assert(all.spent === library.purchases.reduce((t, p) => t + p.price, 0), '總花費正確')
const unrated = (g: Game) => Number(ratingRank(g.ratingPercent, g.reviewCount, meta) === null)
const sorts: Record<LibrarySort, (a: LibraryRow, b: LibraryRow) => number> = {
  purchaseDay: (a, b) => b.purchase.day - a.purchase.day,
  paid: (a, b) => b.purchase.price - a.purchase.price,
  rating: (a, b) =>
    unrated(a.game) - unrated(b.game) || b.game.ratingPercent - a.game.ratingPercent,
  name: (a, b) => a.game.name.localeCompare(b.game.name, 'zh-Hant'),
  vsCurrent: (a, b) => b.comparison.vsCurrent - a.comparison.vsCurrent,
  vsLowest: (a, b) => b.comparison.vsLowest - a.comparison.vsLowest,
}
for (const [sort, compare] of Object.entries(sorts)) {
  const { rows } = libraryRows(ctx, { sort: sort as LibrarySort })
  assert(rows.length === 14 && ordered(rows, compare), `排序 ${sort}`)
}
const refundable = libraryRows(ctx, { onlyRefundable: true }).rows
assert(
  refundable.length === 6 &&
    refundable.every((r) => library.today - r.purchase.day <= meta.refund.windowDays),
  'onlyRefundable 只留期限內',
)
const unplayed = libraryRows(ctx, { onlyUnplayed: true }).rows
assert(unplayed.length === 13 && !ids(unplayed).includes(available[0].id), 'onlyUnplayed')
const tag = available[0].tags[0]
const tagged = libraryRows(ctx, { tags: [tag] }).rows
assert(
  tagged.length === all.rows.filter((r) => r.game.tags.includes(tag)).length &&
    tagged.every((r) => r.game.tags.includes(tag)),
  'tags 篩選',
)
const searched = libraryRows(ctx, { query: `  ${available[3].name.toUpperCase()} ` }).rows
assert(ids(searched).includes(available[3].id) && searched.length < 14, 'query 搜尋')
assert(
  all.rows.every((r) => r.lowAtPurchase === r.purchase.wasHistoricalLow),
  'lowAtPurchase 取自購買紀錄',
)

const hiddenState = run(library, { type: 'SET_SHOW_ADULT', value: false })
const hidden = libraryRows(ctxOf(hiddenState))
assert(
  hidden.rows.length === 12 && hidden.hiddenAdultCount === 2 &&
    !hidden.rows.some((r) => isAdult(r.game)) && all.hiddenAdultCount === 0,
  '成人向隱藏並計數',
)
assert(hidden.ownedCount === 14 && hidden.spent === all.spent, '隱藏不影響擁有數與花費')

const target = available[11]
const paid = library.purchases.find((p) => p.gameId === target.id)!.price
const refunded = run(library, { type: 'REFUND', gameId: target.id })
const after = libraryRows(ctxOf(refunded))
const log = refundedRows(ctxOf(refunded))
assert(!ids(after.rows).includes(target.id), '退款後從 rows 消失')
assert(
  log.length === 1 && log[0].game.id === target.id && log[0].price === paid &&
    log[0].refundedDay === refunded.today,
  '退款後出現在 refundedRows',
)
assert(after.ownedCount === 13 && after.spent === all.spent - paid, '退款不計入擁有數與花費')
const adultRefund = run(
  buy(shown, adults.slice(0, 1)),
  { type: 'REFUND', gameId: adults[0].id },
  { type: 'SET_SHOW_ADULT', value: false },
)
assert(refundedRows(ctxOf(adultRefund)).length === 0, '退款紀錄套用成人向過濾')

console.log('\n=== wishlistRows ===')
const early = run(shown, ...wish([...available.slice(20, 30), ...adults.slice(0, 1)]))
const later = run(nextDays(early, 9), ...wish(available.slice(30, 40)))
const wishState = nextDays(later, 20)
const wishCtx = ctxOf(wishState)
const wishSorts: Record<WishlistSort, (a: WishlistRow, b: WishlistRow) => number> = {
  discount: (a, b) => b.discount - a.discount,
  price: (a, b) => a.price - b.price,
  gapToLow: (a, b) => a.lowStatus.gap - b.lowStatus.gap,
  addedDay: (a, b) => b.addedDay - a.addedDay,
}
for (const [sort, compare] of Object.entries(wishSorts)) {
  const rows = wishlistRows(wishCtx, sort as WishlistSort)
  assert(rows.length === 21 && ordered(rows, compare), `排序 ${sort}`)
}
const wishes = wishlistRows(wishCtx)
assert(
  wishes.every((r) =>
    r.addedPrice === wishCtx.env.pricer.priceOn(r.game.id, r.addedDay)!.price &&
      r.price === wishCtx.env.pricer.priceOn(r.game.id, wishState.today)!.price &&
      r.onSale === r.discount > 0),
  'addedPrice、現價與特賣狀態正確',
)
const wishHidden = wishlistRows(ctxOf(run(wishState, { type: 'SET_SHOW_ADULT', value: false })))
assert(wishHidden.length === 20 && !wishHidden.some((r) => isAdult(r.game)), '成人向過濾')
const bought = buy(wishState, [available[20]])
assert(
  !ids(wishlistRows(ctxOf(bought))).includes(available[20].id) &&
    wishlistRows(ctxOf(bought)).length === 20,
  '買下後從願望單消失',
)

console.log('\n=== 可重現 ===')
const snapshot = () => {
  const s = run(
    buy(nextDays(open('unlimited'), 5), available.slice(0, 4)),
    ...wish(available.slice(8, 12)),
    ...add(available.slice(12, 14)),
    { type: 'REFUND', gameId: available[0].id },
  )
  const c = ctxOf(s)
  return [cartSummary(c), libraryRows(c), refundedRows(c), wishlistRows(c)]
}
assert(isDeepStrictEqual(snapshot(), snapshot()), '同種子同操作結果相同')

console.log(`\n${passed} PASS, ${failures} FAIL`)
if (failures > 0) process.exit(1)
