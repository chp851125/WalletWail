import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { toGame } from '../src/data/normalize.ts'
import { ratingRank } from '../src/data/rating.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { Game, Meta } from '../src/data/types.ts'
import {
  createInitialState, gameReducer, getEnv, type Action, type State,
} from '../src/game/index.ts'
import { accountValueBar, distributions, overview, spendingSeries } from '../src/store/statsPage.ts'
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
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

const run = (state: State, ...actions: Action[]) =>
  actions.reduce((s, a) => {
    const next = gameReducer(s, a, getEnv(s, games, meta) ?? { meta })
    if (next.lastError) throw new Error(`${a.type}: ${next.lastError.code}`)
    return next
  }, state)
const ctxOf = (state: State): StoreCtx => ({ games, env: getEnv(state, games, meta)!, state })
const buy = (state: State, ...ids: string[]) =>
  run(state, ...ids.map((gameId): Action => ({ type: 'ADD_TO_CART', gameId })), { type: 'CHECKOUT' })
const nextDay = (state: State) => run(state, { type: 'NEXT_DAY' })
const open = () =>
  run(createInitialState(), {
    type: 'START_RUN', seed: 'WAIL-TSTA', days: null, mode: 'unlimited',
  })

console.log('種子 WAIL-TSTA')
console.log('沒有擁有任何遊戲')
const empty = ctxOf(open())
const o0 = overview(empty)
assert(
  [o0.ownedCount, o0.spent, o0.savedAmount, o0.savedPct, o0.lowHitCount, o0.lowHitRate,
    o0.unplayedRatio, o0.unplayedCount, o0.avgDiscountPct, o0.avgPaid, o0.costPerHour,
    o0.refund.count, o0.refund.amount].every((v) => v === 0),
  'overview 數值皆為 0',
)
assert(o0.priciest === null && o0.cheapest === null, 'priciest、cheapest 為 null')
const bar0 = accountValueBar(empty)
assert(bar0.paidPos >= 0 && bar0.paidPos <= 1, `paidPos 在 0–1（${bar0.paidPos}）`)
const d0 = distributions(empty)
assert(d0.byTag.length === 0 && sum(d0.byDiscount.map((b) => b.count)) === 0, '分佈皆為空')

// 四個折扣段各挑一款，tier 與 playHours 互不相同
const BANDS: [number, number][] = [[0, 0], [1, 49], [50, 79], [80, 100]]
// 後兩款在兩天後購買，折扣要看那一天
function pickFour(state: State, taken: Game[] = []): Game[] | null {
  if (taken.length === BANDS.length) return taken
  const ctx = ctxOf(state)
  const buyDay = state.today + (taken.length < 2 ? 0 : 2)
  const [lo, hi] = BANDS[taken.length]
  for (const g of visibleGames(ctx)) {
    const d = ctx.env.pricer.priceOn(g.id, buyDay)!.discount
    if (d < lo || d > hi) continue
    if (taken.some((t) => t.tier === g.tier || t.playHours === g.playHours)) continue
    const result = pickFour(state, [...taken, g])
    if (result) return result
  }
  return null
}

let start = open()
let picks = pickFour(start)
for (let i = 0; !picks && i < 120; i++) {
  start = nextDay(start)
  picks = pickFour(start)
}
if (!picks) throw new Error('找不到四個折扣段的樣本')

const scenario = (from: State) => {
  const ids = picks!.map((g) => g.id)
  const first = buy(from, ids[0], ids[1])
  const priceA = ids.slice(0, 2).map((id) => ctxOf(from).env.pricer.priceOn(id, from.today)!)
  const later = nextDay(nextDay(first))
  const priceB = ids.slice(2).map((id) => ctxOf(later).env.pricer.priceOn(id, later.today)!)
  return { first, bought: buy(later, ids[2], ids[3]), infos: [...priceA, ...priceB] }
}
const { bought, infos } = scenario(start)
const ctx = ctxOf(bought)
const paid = infos.map((i) => i.price)
const base = picks.map((g) => g.basePrice)
const spent = sum(paid)
picks.forEach((g, i) => console.log(
  `  樣本 ${g.id} tier ${g.tier} ${g.playHours} 小時 -${infos[i].discount}% 付 ${paid[i]}`,
))

console.log('購買 4 款')
const o = overview(ctx)
assert(o.ownedCount === 4 && o.spent === spent && o.unplayedCount === 4, '擁有數、花費、未玩數')
assert(near(o.avgDiscountPct, ((sum(base) - spent) / sum(base)) * 100), 'avgDiscountPct 與手算一致')
assert(near(o.avgPaid, spent / 4), 'avgPaid 與手算一致')
assert(near(o.costPerHour, spent / sum(picks.map((g) => g.playHours))), 'costPerHour 與手算一致')
const maxPaid = Math.max(...paid)
const minPaid = Math.min(...paid)
assert(
  o.priciest?.price === maxPaid && paid[picks.indexOf(o.priciest.game)] === maxPaid,
  'priciest 與手算一致',
)
assert(
  o.cheapest?.price === minPaid && paid[picks.indexOf(o.cheapest.game)] === minPaid,
  'cheapest 與手算一致',
)
const dist = distributions(ctx)
assert(
  isDeepStrictEqual(dist.byDiscount.map((b) => b.count), [1, 1, 1, 1]),
  'byDiscount 四段各 1 款',
)

console.log('退款一款')
const gone = picks[3]
const played = run(nextDay(bought), { type: 'MARK_PLAYED', gameId: picks[0].id })
const after = run(played, { type: 'REFUND', gameId: gone.id })
const actx = ctxOf(after)
const ao = overview(actx)
const rest = spent - paid[3]
assert(ao.ownedCount === 3 && ao.spent === rest && ao.unplayedCount === 2, 'overview 不計退款款')
assert(near(ao.avgPaid, rest / 3), '退款後 avgPaid')
assert(ao.priciest?.game.id !== gone.id && ao.cheapest?.game.id !== gone.id, '最貴最便宜不含退款款')
assert(ao.refund.count === 1 && ao.refund.amount === paid[3], 'refund 次數與金額')
const ad = distributions(actx)
const totals = (d: ReturnType<typeof distributions>) =>
  [d.byTier, d.byRating, d.byDiscount].map((list) => sum(list.map((x) => x.count)))
assert(totals(ad).every((n) => n === 3), '各組數量加總等於 ownedCount')
assert(sum(ad.byTier.map((t) => t.spent)) === rest, 'byTier 花費加總')
assert(ad.byTier.find((t) => t.tier === gone.tier)!.count === 0, '退款款不在 byTier')
assert(isDeepStrictEqual(ad.byDiscount.map((b) => b.count), [1, 1, 1, 0]), 'byDiscount 歸類與手算一致')
assert(
  ad.byRating.every((r) => r.count === picks!.slice(0, 3).filter((g) => {
    const rank = ratingRank(g.ratingPercent, g.reviewCount, meta)
    return r.id === (rank === null ? 'unrated' : meta.ratingLevels[rank].id)
  }).length),
  'byRating 歸類與手算一致',
)
assert(
  ad.byTag.length <= 6 && ad.byTag.every((t, i) => t.tag in meta.tags &&
    (i === 0 || ad.byTag[i - 1].count >= t.count) &&
    t.count === picks!.slice(0, 3).filter((g) => g.tags.includes(t.tag)).length),
  'byTag 最多 6 筆、依數量遞減且數量正確',
)

console.log('accountValueBar')
const bar = accountValueBar(actx)
assert(bar.min <= bar.paid && bar.paid <= bar.max, `min ≤ paid ≤ max（${bar.min}/${bar.paid}/${bar.max}）`)
assert(bar.paid === ao.spent && bar.max === sum(base.slice(0, 3)), 'paid = spent、max = 原價總和')
assert(
  bar.min === sum(picks.slice(0, 3).map((g) => actx.env.pricer.lowestUntil(g.id, after.today)!.price)),
  'min = 目前史低總和',
)
assert(bar.paidPos >= 0 && bar.paidPos <= 1, 'paidPos 在 0–1')

console.log('spendingSeries')
const series = spendingSeries(actx)
const days = after.today - after.run!.startDay + 1
assert(
  series.length === days && series.every((d, i) => d.day === after.run!.startDay + i),
  `天數正確（${series.length}）`,
)
assert(sum(series.map((d) => d.bought)) === spent, 'bought 加總含已退款')
assert(sum(series.map((d) => d.refunded)) === paid[3], 'refunded 加總')
assert(series[series.length - 1].cumulative === ao.spent, '最後一天 cumulative = spent')

console.log('成人向')
const adultState = run(after, { type: 'SET_SHOW_ADULT', value: true })
const adult = visibleGames(ctxOf(adultState)).find(isAdult)!
const hidden = run(buy(adultState, adult.id), { type: 'SET_SHOW_ADULT', value: false })
const ho = overview(ctxOf(hidden))
const hd = distributions(ctxOf(hidden))
assert(ho.ownedCount === 4 && ho.spent > ao.spent, '開關關閉時仍計入 overview')
assert(totals(hd).every((n) => n === 4), '開關關閉時仍計入分佈')

console.log('重現性')
const again = scenario(start).bought
const snapshot = (s: State) => {
  const c = ctxOf(s)
  return [overview(c), accountValueBar(c), spendingSeries(c), distributions(c)]
}
assert(isDeepStrictEqual(snapshot(again), snapshot(bought)), '同種子同操作結果相同')

console.log(`\ncheck:stats：${passed} PASS、${failures} FAIL`)
if (failures > 0) process.exit(1)
