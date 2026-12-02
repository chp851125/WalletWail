import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { toGame } from '../src/data/normalize.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { Meta } from '../src/data/types.ts'
import { toDay } from '../src/engine/calendar.ts'
import {
  createInitialState, gameReducer, getEnv, type Action, type State,
} from '../src/game/index.ts'
import { makeScale, nearestIndex, stepPath, xTicks } from '../src/store/chartMath.ts'
import { lowStatus } from '../src/store/detail.ts'
import {
  eventBands, historyOf, priceStats, purchaseMarks, salePeriods, sourceLabel,
  type HistoryRange,
} from '../src/store/history.ts'
import { visibleGames, type StoreCtx } from '../src/store/visibility.ts'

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
const nextDays = (state: State, count: number) =>
  run(state, ...Array.from({ length: count }, (): Action => ({ type: 'NEXT_DAY' })))
const open = () =>
  run(createInitialState(), {
    type: 'START_RUN', seed: 'WAIL-TSTA', days: null, mode: 'unlimited',
  })

const DAYS_IN = 60
const state = nextDays(open(), DAYS_IN)
const ctx = ctxOf(state)
const { pricer } = ctx.env
const startDay = state.run!.startDay
const today = state.today
const ranges: HistoryRange[] = ['all', 90, 30]
const visible = visibleGames(ctx)
const full = (id: string) => historyOf(ctx, id, 'all')

console.log(`種子 WAIL-TSTA，今天 = 開局後第 ${DAYS_IN + 1} 天，可見遊戲 ${visible.length} 款`)

// 挑樣本
const info = visible.map((g) => {
  const h = full(g.id)
  return { g, h, periods: salePeriods(h) }
})
const oldGame = info.find((x) => x.h.days.length === meta.preHistoryDays + DAYS_IN + 1)
const never = info.find((x) => x.periods.length === 0)
const newest = info
  .filter((x) => toDay(x.g.releaseDate) > startDay - meta.preHistoryDays)
  .sort((a, b) => a.h.days.length - b.h.days.length)[0]
const saleNow = info.find((x) => {
  const p = x.periods[x.periods.length - 1]
  return x.periods.length >= 2 && p?.endDay === today
})
const busiest = [...info].sort((a, b) => b.periods.length - a.periods.length)[0]
assert(!!oldGame && !!never && !!newest && !!saleNow, '找得到樣本（長歷史、從未特賣、新作、正在特賣）')
console.log(`  樣本：長 ${oldGame?.g.id}、從未特賣 ${never?.g.id}、新作 ${newest?.g.id}、特賣中 ${saleNow?.g.id}`)

console.log('historyOf')
for (const x of [oldGame!, newest!, busiest]) {
  const id = x.g.id
  const all = historyOf(ctx, id, 'all')
  const release = toDay(x.g.releaseDate)
  const first = Math.max(release, startDay - meta.preHistoryDays)
  assert(all.days.length === today - first + 1 && all.days[0] === first, `${id} all 天數與起點正確`)
  for (const n of [90, 30] as const) {
    const h = historyOf(ctx, id, n)
    const from = Math.max(first, today - n + 1)
    assert(
      h.days.length <= n && h.days[0] >= first && h.days[0] === from && h.days.length === today - from + 1,
      `${id} ${n} 天範圍正確（${h.days.length} 天）`,
    )
  }
  assert(
    all.days.every((d, i) => {
      const p = pricer.priceOn(id, d)!
      return p.price === all.prices[i] && p.discount === all.discounts[i] && p.source === all.sources[i]
    }),
    `${id} 與 priceOn 逐日一致`,
  )
}
assert(
  newest!.h.days.length < oldGame!.h.days.length &&
    historyOf(ctx, newest!.g.id, 'all').days.every((d) => d >= toDay(newest!.g.releaseDate)),
  '新作歷史較短且不含未發售日',
)

console.log('salePeriods')
for (const x of [busiest, saleNow!, oldGame!]) {
  const { h, periods } = x
  const sorted = periods.every((p, i) => i === 0 || p.startDay > periods[i - 1].endDay + 1)
  assert(sorted, `${x.g.id} 各檔依序且不重疊、不相連`)
  const covered = h.days.every((d, i) => {
    const n = periods.filter((p) => d >= p.startDay && d <= p.endDay).length
    return h.discounts[i] > 0 ? n === 1 : n === 0
  })
  assert(covered, `${x.g.id} 折扣日恰在一檔內、非折扣日不在任何一檔`)
  let manual = 0
  h.discounts.forEach((d, i) => {
    if (d > 0 && (i === 0 || h.discounts[i - 1] === 0)) manual++
  })
  assert(manual === periods.length, `${x.g.id} 檔數與手算一致（${manual}）`)
  assert(
    periods.every((p) => {
      const idx = h.days.filter((d) => d >= p.startDay && d <= p.endDay).map((d) => h.days.indexOf(d))
      return p.maxDiscount === Math.max(...idx.map((i) => h.discounts[i])) &&
        p.minPrice === Math.min(...idx.map((i) => h.prices[i]))
    }),
    `${x.g.id} 檔內最大折扣與最低價正確`,
  )
}

console.log('priceStats')
for (const x of [oldGame!, busiest, newest!]) {
  const id = x.g.id
  const s = priceStats(ctx, id)
  const lo = pricer.lowestUntil(id, today)!
  assert(s.lowest.price === lo.price && s.lowest.day === lo.day, `${id} lowest 等於 lowestUntil`)
  const avg = x.h.discounts.reduce((a, b) => a + b, 0) / x.h.days.length
  assert(Math.abs(s.avgDiscount - avg) < 1e-9, `${id} avgDiscount 與手算一致`)
  const ratio = x.h.discounts.filter((d) => d > 0).length / x.h.days.length
  assert(Math.abs(s.saleDayRatio - ratio) < 1e-9, `${id} saleDayRatio 與手算一致`)
  assert(s.gapToLow === lowStatus(ctx, id).gap, `${id} gapToLow 等於 lowStatus gap`)
  assert(s.saleCount === x.periods.length, `${id} saleCount 等於檔數`)
  const deepest = Math.max(0, ...x.periods.map((p) => p.maxDiscount))
  assert((s.deepest?.maxDiscount ?? 0) === deepest, `${id} deepest 為最深一檔`)
}
{
  const s = priceStats(ctx, never!.g.id)
  assert(
    s.saleCount === 0 && s.avgDiscount === 0 && s.saleDayRatio === 0 &&
      s.currentSale === null && s.lastSale === null && s.deepest === null,
    '從未特賣的遊戲各欄位為空值',
  )
  assert(s.gapToLow === 0 && s.lowest.price === s.basePrice, '從未特賣：史低等於原價')
}
{
  const s = priceStats(ctx, saleNow!.g.id)
  assert(s.currentSale !== null && s.currentSale.endDay === today, '正在特賣：currentSale 含今天')
  assert(
    s.lastSale !== null && s.lastSale.startDay !== s.currentSale!.startDay &&
      s.lastSale.endDay < s.currentSale!.startDay,
    '正在特賣：lastSale 不等於 currentSale 且更早',
  )
  assert(s.lastSale!.daysAgo === today - s.lastSale!.endDay, 'lastSale.daysAgo 正確')
}
{
  const idle = info.find((x) => {
    const p = x.periods[x.periods.length - 1]
    return p && p.endDay < today
  })!
  const s = priceStats(ctx, idle.g.id)
  assert(
    s.currentSale === null && s.lastSale?.endDay === idle.periods[idle.periods.length - 1].endDay,
    '未特賣中：lastSale 為最近一檔已結束的特賣',
  )
}

console.log('purchase / refund / purchaseMarks')
{
  const id = busiest.g.id
  assert(priceStats(ctx, id).purchase === null, '未購買 purchase 為 null')
  const bought = run(state, { type: 'ADD_TO_CART', gameId: id }, { type: 'CHECKOUT' })
  const bctx = ctxOf(bought)
  const s = priceStats(bctx, id)
  const p = bought.purchases[0]
  assert(
    s.purchase !== null && s.purchase.day === today && s.purchase.price === p.price &&
      s.purchase.wasHistoricalLow === p.wasHistoricalLow,
    '購買後 purchase 正確',
  )
  const marks = purchaseMarks(bctx, id, today - 30, today)
  assert(marks.length === 1 && marks[0].day === today && marks[0].price === p.price, '購買標記正確')
  assert(purchaseMarks(bctx, id, startDay - 400, today - 1).length === 0, '區間外不標')
  const later = nextDays(bought, 1)
  assert(purchaseMarks(ctxOf(later), id, today + 1, today + 1).length === 0, '標記只落在區間內')
  const refunded = run(bought, { type: 'REFUND', gameId: id })
  const rctx = ctxOf(refunded)
  assert(priceStats(rctx, id).purchase === null, '退款後 purchase 為 null')
  assert(purchaseMarks(rctx, id, startDay - 400, today).length === 0, '已退款者不出現在標記')
}

console.log('sourceLabel / eventBands')
{
  const ev = meta.events[0]
  assert(sourceLabel('weekly', undefined, meta) === '平日特賣', 'weekly 標籤')
  assert(sourceLabel('event', ev.id, meta) === ev.zh, 'event 標籤為節日中文名稱')
  assert(sourceLabel('flash', undefined, meta) === '每日閃購', 'flash 標籤')
  assert(sourceLabel('guarantee', undefined, meta) === '特賣', 'guarantee 標籤')
  assert(sourceLabel('none', undefined, meta) === '原價', 'none 標籤')
  const zhs = new Set(meta.events.map((e) => e.zh))
  for (const range of ranges) {
    const h = historyOf(ctx, oldGame!.g.id, range)
    const bands = eventBands(ctx, h.fromDay, h.toDay)
    assert(
      bands.every((b) => b.startDay >= h.fromDay && b.endDay <= h.toDay && b.startDay <= b.endDay && zhs.has(b.zh)),
      `eventBands ${range} 均落在區間內且名稱來自 meta（${bands.length} 個）`,
    )
  }
  const h30 = historyOf(ctx, oldGame!.g.id, 30)
  const bands30 = eventBands(ctx, h30.fromDay, h30.toDay)
  const bandsAll = eventBands(ctx, full(oldGame!.g.id).fromDay, today)
  assert(bands30.length <= bandsAll.length, '30 天的節日數不多於全部')
  const cut = bandsAll.find((b) => b.startDay < h30.fromDay && b.endDay >= h30.fromDay)
  if (cut) {
    const clipped = bands30.find((b) => b.zh === cut.zh && b.endDay === cut.endDay)
    assert(!!clipped && clipped.startDay === h30.fromDay, '跨越起點的節日被裁切到區間起點')
  } else {
    assert(true, '30 天起點沒有跨越中的節日（略過裁切檢查）')
  }
}

console.log('chartMath')
{
  const h = full(oldGame!.g.id)
  const base = oldGame!.g.basePrice
  const scale = makeScale({
    fromDay: h.fromDay, toDay: h.toDay, basePrice: base, width: 640, height: 210,
    padding: { top: 22, right: 18, bottom: 24, left: 48 },
  })
  assert(scale.x(h.fromDay) === 48 && scale.x(h.toDay) === 640 - 18, 'x 為左右邊界')
  assert(scale.y(0) === 210 - 24, 'y(0) 為底')
  assert(scale.y(base) > 22, 'y(basePrice) 在頂部之下')
  assert(scale.dayAt(scale.x(h.fromDay + 100)) === h.fromDay + 100, 'dayAt 為 x 的反函數')
  const ticks = scale.niceTicks
  assert(ticks[0] === 0 && ticks.length >= 2 && ticks.every((t) => t <= base), 'niceTicks 範圍正確')
  const idx = nearestIndex(h.days, scale.x(h.days[200]) + 0.3, scale)
  assert(idx === 200, 'nearestIndex 回傳最近的日子')
  assert(nearestIndex(h.days, -50, scale) === 0 && nearestIndex(h.days, 9999, scale) === h.days.length - 1, 'nearestIndex 夾在兩端')
  for (const range of ranges) {
    const r = historyOf(ctx, oldGame!.g.id, range)
    const sc = makeScale({
      fromDay: r.fromDay, toDay: r.toDay, basePrice: base, width: 640, height: 210,
      padding: { top: 22, right: 18, bottom: 24, left: 48 },
    })
    const path = stepPath(r.days, r.prices, sc)
    let changes = 0
    for (let i = 1; i < r.prices.length; i++) if (r.prices[i] !== r.prices[i - 1]) changes++
    assert((path.match(/V/g) ?? []).length === changes, `stepPath ${range} 轉折數 = 價格變動次數（${changes}）`)
    const t = xTicks(r.fromDay, r.toDay)
    assert(t.length >= 3 && t.length <= 8, `xTicks ${range} 刻度數 ${t.length} 在 3–8`)
    assert(t.every((k) => k.day >= r.fromDay && k.day <= r.toDay), `xTicks ${range} 都在區間內`)
  }
  assert(xTicks(h.fromDay, h.toDay).every((k) => /^\d+月$/.test(k.label)), '全部範圍標籤為「M月」')
  assert(xTicks(today - 29, today).every((k) => /^\d+\/\d+$/.test(k.label)), '30 天範圍標籤為 M/D')
}

console.log('決定性')
{
  const a = ctxOf(nextDays(open(), DAYS_IN))
  const b = ctxOf(nextDays(open(), DAYS_IN))
  const id = busiest.g.id
  assert(
    isDeepStrictEqual(historyOf(a, id, 'all'), historyOf(b, id, 'all')) &&
      isDeepStrictEqual(priceStats(a, id), priceStats(b, id)),
    '同種子同操作結果相同',
  )
}

console.log(`\ncheck:history ${failures === 0 ? 'OK' : 'FAILED'}（通過 ${passed}，失敗 ${failures}）`)
if (failures > 0) process.exit(1)
