import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { toGame } from '../src/data/normalize.ts'
import { ratingRank } from '../src/data/rating.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { Game, Meta } from '../src/data/types.ts'
import { fromDay, toDay } from '../src/engine/calendar.ts'
import {
  createInitialState, gameReducer, getEnv, ownedIds, type Action, type State,
} from '../src/game/index.ts'
import { lowStatus, ownershipInfo, relationLabel, type LowStatus } from '../src/store/detail.ts'
import {
  defaultFilters, queryGames, type BrowseFilters, type SortKey, type StoreItem,
} from '../src/store/filters.ts'
import {
  activeEvents, bonePicks, dailyPicks, flashToday, heroSlides, newReleases, popular,
} from '../src/store/home.ts'
import { seriesMembers, seriesRoot } from '../src/store/series.ts'
import { similarGames } from '../src/store/similar.ts'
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
const query = (ctx: StoreCtx, patch: Partial<BrowseFilters> = {}) =>
  queryGames(ctx, { ...defaultFilters, ...patch })
const ids = (list: Game[]) => list.map((g) => g.id)
const open = (seed: string) =>
  run(createInitialState(), { type: 'START_RUN', seed, days: null, mode: 'unlimited' })

const opened = open('WAIL-TSTA')
assert(opened.phase === 'playing', '開局成功')
// 取連續 120 天，涵蓋不同的特賣、節日與新品
const days: State[] = [opened]
while (days.length < 120) days.push(run(days[days.length - 1], { type: 'NEXT_DAY' }))
const withAdult = (s: State) => run(s, { type: 'SET_SHOW_ADULT', value: true })

const sections = (ctx: StoreCtx) => ({
  visible: visibleGames(ctx),
  hero: heroSlides(ctx),
  flash: flashToday(ctx),
  daily: dailyPicks(ctx),
  bone: bonePicks(ctx),
  fresh: newReleases(ctx),
  popular: popular(ctx),
  query: query(ctx).map((i) => i.game),
})

console.log('\n=== 首頁各區塊（120 天）===')
let hiddenOk = true
let releasedOk = true
let heroOk = true
let boneOk = true
let freshOk = true
let flashOk = true
let dailyOk = true
let freshSeen = 0
let eventSeen = 0
let eventOk = true
for (const state of days) {
  const ctx = ctxOf(state)
  const { pricer } = ctx.env
  const today = state.today
  const off = sections(ctx)
  hiddenOk &&= !Object.values(off).flat().some(isAdult)
  releasedOk &&= [off, sections(ctxOf(withAdult(state)))]
    .flatMap((s) => Object.values(s).flat())
    .every((g) => toDay(g.releaseDate) <= today)
  const discountOf = (g: Game) => pricer.discountOn(g.id, today).discount
  const priceOf = (g: Game) => pricer.priceOn(g.id, today)!.price
  heroOk &&= off.hero.length >= 3 && off.hero.length <= 5 &&
    off.hero.every((g) => discountOf(g) > 0)
  boneOk &&= off.bone.length <= 10 && off.bone.every((g, i) => {
    const prev = off.bone[i - 1]
    return discountOf(g) >= 50 && (!prev || discountOf(prev) > discountOf(g) ||
      (discountOf(prev) === discountOf(g) && priceOf(prev) <= priceOf(g)))
  })
  freshOk &&= off.fresh.every((g, i) => toDay(g.releaseDate) >= today - 30 &&
    (i === 0 || off.fresh[i - 1].releaseDate >= g.releaseDate))
  freshSeen += off.fresh.length
  const events = activeEvents(ctx)
  eventSeen += events.length
  eventOk &&= events.every((e) => e.daysLeft >= 0)
  flashOk &&= off.flash.length <= 2 &&
    off.flash.every((g) => pricer.flashDealsOn(today).includes(g.id))
  dailyOk &&= off.daily.length === 5 && new Set(ids(off.daily)).size === 5
}
assert(hiddenOk, 'showAdult 關閉時各區塊與 queryGames 沒有成人向')
const adultCtx = ctxOf(withAdult(opened))
assert(visibleGames(adultCtx).some(isAdult), 'showAdult 開啟時 visibleGames 含成人向')
assert(query(adultCtx).some((i) => isAdult(i.game)), 'showAdult 開啟時 queryGames 含成人向')
assert(releasedOk, '所有結果皆已發售')
assert(heroOk, 'heroSlides 3–5 款且皆有折扣')
assert(boneOk, 'bonePicks 皆 >= 50 且已排序')
assert(freshOk && freshSeen > 0, `newReleases 皆在 30 天內、新到舊（累計 ${freshSeen} 筆）`)
assert(flashOk, 'flashToday 最多 2 款且來自當日閃購')
assert(eventOk && eventSeen > 0, 'activeEvents 有節日且剩餘天數不為負')

console.log('\n=== 每日推薦 ===')
const ctx = ctxOf(opened)
const first = ids(dailyPicks(ctx))
assert(dailyOk, '每天 5 款且不重複')
assert(isDeepStrictEqual(first, ids(dailyPicks(ctxOf({ ...opened })))), '同一天結果相同')
assert(!isDeepStrictEqual(first, ids(dailyPicks(ctxOf(days[1])))), '不同天結果不同')
const bought = run(opened, { type: 'ADD_TO_CART', gameId: first[0] }, { type: 'CHECKOUT' })
assert(ownedIds(bought).includes(first[0]) && !ids(dailyPicks(ctxOf(bought))).includes(first[0]),
  '不含已擁有')
assert(days.every((s) => !dailyPicks(ctxOf(s), 20).some(isAdult)), '成人向關閉時不含 adult')

console.log('\n=== 篩選 ===')
const total = query(ctx).length
const tags = ['action', 'rpg']
const all = query(ctx, { tags, tagMode: 'all' })
const any = query(ctx, { tags, tagMode: 'any' })
assert(all.length <= any.length && any.length > 0 && any.length < total &&
  all.every((i) => tags.every((t) => i.game.tags.includes(t))) &&
  any.every((i) => tags.some((t) => i.game.tags.includes(t))),
  `標籤 all ${all.length} <= any ${any.length}`)
const byTag = query(ctx, { query: meta.tags.rpg })
assert(byTag.length > 0 && visibleGames(ctx).filter((g) => g.tags.includes('rpg'))
  .every((g) => byTag.some((i) => i.game.id === g.id)), '中文標籤名稱可搜到')
const sample = visibleGames(ctx)[0]
assert(query(ctx, { query: `  ${sample.developer.toUpperCase()} ` })
  .some((i) => i.game.id === sample.id), 'developer 可搜到（不分大小寫）')
const ranged = query(ctx, { minPrice: 100, maxPrice: 500 })
assert(ranged.length > 0 &&
  ranged.length === query(ctx).filter((i) => i.price >= 100 && i.price <= 500).length &&
  ranged.every((i) => i.price >= 100 && i.price <= 500), `價格區間 ${ranged.length} 款`)
const rankOf = (i: StoreItem) => ratingRank(i.game.ratingPercent, i.game.reviewCount, meta)
const rated = query(ctx, { minRating: 'very_positive' })
assert(rated.length > 0 &&
  rated.length === query(ctx).filter((i) => (rankOf(i) ?? Infinity) <= 1).length &&
  rated.every((i) => (rankOf(i) ?? Infinity) <= 1), `評價下限 ${rated.length} 款`)
assert(query(ctx, { minRating: 'overwhelmingly_negative' }).every((i) => rankOf(i) !== null),
  '啟用評價下限時排除評價不足')
const sale = query(ctx, { onSaleOnly: true })
assert(sale.length > 0 && sale.length === query(ctx).filter((i) => i.discount > 0).length &&
  sale.every((i) => i.discount > 0), `onSaleOnly ${sale.length} 款`)
// 單日不一定有史低，取連續日中第一個有的
const lowDay = days.find((s) => query(ctxOf(s), { lowOnly: true }).length > 0) ?? opened
const low = query(ctxOf(lowDay), { lowOnly: true })
assert(low.length > 0 &&
  low.every((i) => ctx.env.pricer.isHistoricalLow(i.game.id, lowDay.today)),
  `lowOnly ${low.length} 款`)
const hidden = query(ctxOf(bought), { hideOwned: true })
assert(hidden.length === total - 1 && !hidden.some((i) => i.game.id === first[0]) &&
  query(ctxOf(bought)).some((i) => i.game.id === first[0] && i.owned), 'hideOwned')

console.log('\n=== 排序 ===')
const orders: Record<SortKey, (i: StoreItem) => number[]> = {
  popular: (i) => [-i.game.reviewCount],
  discount: (i) => [-i.discount],
  priceAsc: (i) => [i.price],
  priceDesc: (i) => [-i.price],
  rating: (i) => [rankOf(i) === null ? 1 : 0, -i.game.ratingPercent],
  newest: (i) => [-toDay(i.game.releaseDate)],
}
const inOrder = (a: StoreItem, b: StoreItem, key: (i: StoreItem) => number[]) => {
  const x = key(a)
  const y = key(b)
  const at = x.findIndex((v, n) => v !== y[n])
  return at < 0 ? a.game.id < b.game.id : x[at] < y[at]
}
for (const sort of Object.keys(orders) as SortKey[]) {
  const list = query(ctx, { sort })
  assert(list.length === total &&
    list.every((i, n) => n === 0 || inOrder(list[n - 1], i, orders[sort])), `排序 ${sort}`)
}

console.log('\n=== 系列 ===')
const gamesById = new Map(games.map((g) => [g.id, g]))
const sequel = games.find((g) => g.entryType === 'sequel' && gamesById.has(g.prevId))!
const members = seriesMembers(sequel.id, gamesById)
assert(isDeepStrictEqual(ids(members), ids(seriesMembers(sequel.prevId, gamesById))),
  `續作 ${sequel.id} 與前作 ${sequel.prevId} 成員相同（${ids(members).join(', ')}）`)
assert(ids(members).includes(sequel.id) && ids(members).includes(sequel.prevId) &&
  members.every((g, i) => i === 0 || members[i - 1].releaseDate <= g.releaseDate),
  '含自己與前作，依發售日排序')
assert(members.every((g) => seriesRoot(g.id, gamesById) === seriesRoot(sequel.id, gamesById)),
  '成員的根作品相同')

console.log('\n=== 詳情頁：史低狀態 ===')
// 往後推進日期直到找到指定案例（最多 365 天）
function findCase(want: LowStatus, extra: (r: ReturnType<typeof lowStatus>) => boolean) {
  let state = opened
  for (let n = 0; n <= 365; n++) {
    const target = ctxOf(state)
    for (const g of visibleGames(target)) {
      const result = lowStatus(target, g.id)
      if (result.status === want && extra(result)) {
        console.log(`  ${want}：${g.id}，${fromDay(state.today)}（第 ${n + 1} 天）`)
        return { ...result, ctx: target, id: g.id }
      }
    }
    state = run(state, { type: 'NEXT_DAY' })
  }
  return null
}
const lowCase = findCase('low', () => true)
assert(!!lowCase && lowCase.ctx.env.pricer.isHistoricalLow(lowCase.id, lowCase.ctx.state.today) &&
  lowCase.current.discount > 0 && lowCase.gap === 0, 'low：今天剛好史低，gap 為 0')
const nearCase = findCase('near', (r) => r.gap > 0)
assert(!!nearCase && nearCase.current.discount > 0 &&
  nearCase.current.price <= nearCase.lowest.price * meta.pricing.nearLowRatio &&
  !nearCase.ctx.env.pricer.isHistoricalLow(nearCase.id, nearCase.ctx.state.today),
  'near：特賣中、非史低、在 nearLowRatio 內')
const neverCase = findCase('none', (r) => r.lowest.discount === 0)
assert(!!neverCase && neverCase.current.discount === 0 && neverCase.gap === 0,
  'none：從未特賣')
const farCase = findCase('none', (r) => r.current.discount > 0)
assert(!!farCase && farCase.current.price > farCase.lowest.price * meta.pricing.nearLowRatio,
  'none：特賣中但離史低太遠')
assert([lowCase, nearCase, neverCase, farCase].every((c) => !!c &&
  c.gap === c.current.price - c.ctx.env.pricer.lowestUntil(c.id, c.ctx.state.today)!.price),
  'gap = 現價 - 史低價')

console.log('\n=== 詳情頁：擁有與退款 ===')
const target = first[0]
const next = (s: State, n: number) =>
  run(s, ...Array.from({ length: n }, (): Action => ({ type: 'NEXT_DAY' })))
const infoOf = (s: State) => ownershipInfo(ctxOf(s), target)
const { windowDays } = meta.refund
assert(infoOf(opened) === null, '未擁有回傳 null')
const day0 = infoOf(bought)
assert(day0?.purchase.gameId === target && day0.refund.canRefund &&
  day0.refund.daysLeft === windowDays && day0.comparison.heldDays === 0,
  `購買當天 daysLeft = ${windowDays}`)
const day3 = infoOf(next(bought, 3))
assert(day3?.refund.canRefund === true && day3.refund.daysLeft === 0, '第 3 天可退，daysLeft 0')
const day4 = infoOf(next(bought, 4))
assert(day4?.refund.canRefund === false && day4.refund.reason === '已超過退款期限', '第 4 天已過期')
const refunded = run(bought, { type: 'REFUND', gameId: target })
assert(infoOf(refunded) === null, '退款後回傳 null')
const again = infoOf(run(refunded, { type: 'ADD_TO_CART', gameId: target }, { type: 'CHECKOUT' }))
assert(again?.refund.canRefund === false && again.refund.reason === '同款只能退款一次',
  '退款後再買不能再退')

console.log('\n=== 詳情頁：系列關係 ===')
const labelOf = (entryType: Game['entryType']) =>
  relationLabel(games.find((g) => g.entryType === entryType)!)
assert(labelOf('original') === null, 'original 回傳 null')
assert(labelOf('sequel') === '續作', 'sequel 回傳「續作」')
assert(labelOf('spinoff') === '外傳', 'spinoff 回傳「外傳」')

console.log('\n=== 效能 ===')
// 換種子取得沒有快取的 pricer
const perf = open('WAIL-PERF')
const timed = (label: string, patch: Partial<BrowseFilters>) => {
  const target = ctxOf(perf)
  const from = performance.now()
  query(target, patch)
  console.log(`  queryGames ${games.length} 款（${label}）：${(performance.now() - from).toFixed(1)} ms`)
}
timed('首次', {})
timed('快取後', {})
timed('只看史低，首次', { lowOnly: true })
timed('只看史低，快取後', { lowOnly: true })

console.log('相似遊戲')
{
  const byId = new Map(games.map((g) => [g.id, g]))
  const ctx = ctxOf(opened)
  const visible = visibleGames(ctx)
  const all = visible.map((g) => ({ g, list: similarGames(ctx, g.id, byId, meta) }))
  assert(all.every(({ list }) => list.length > 0 && list.length <= meta.similarGames.count), `每款都有 1–${meta.similarGames.count} 款相似遊戲`)
  assert(all.every(({ g, list }) => list.every((x) => seriesRoot(x.game.id, byId) !== seriesRoot(g.id, byId))), '不含自己與同系列')
  assert(all.every(({ list }) => list.every((x) => visible.includes(x.game))), '不含未發售與隱藏的成人向')
  assert(all.every(({ g, list }) => list.every((x) => x.shared.length > 0 && x.shared.every((t) => g.tags.includes(t) && x.game.tags.includes(t)))), '共同標籤確實為雙方共有')
  for (const tag of ['farm', 'wuxia', 'xianxia', 'guofeng', 'rhythm', 'racing']) {
    const own = all.filter(({ g }) => g.tags.includes(tag))
    assert(own.length >= 5 && own.every(({ list }) => list.some((x) => x.game.tags.includes(tag))), `${meta.tags[tag]}（${own.length} 款）互相推薦得到`)
  }
  assert(isDeepStrictEqual(similarGames(ctx, 'g001', byId, meta), similarGames(ctx, 'g001', byId, meta)), '結果固定')
}

console.log(`\n通過 ${passed} 項${failures === 0 ? '，全部檢查通過' : `，失敗 ${failures} 項`}`)
process.exitCode = failures === 0 ? 0 : 1
