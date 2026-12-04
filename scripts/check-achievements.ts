import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { toGame } from '../src/data/normalize.ts'
import { ratingRank } from '../src/data/rating.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { AchievementMetric, Game, Meta } from '../src/data/types.ts'
import { eventsOnDay, fromDay, toDay } from '../src/engine/calendar.ts'
import {
  createEnv, createInitialState, gameReducer, getEnv, type Action, type Mode, type State,
} from '../src/game/index.ts'
import { diffUnlocked, evaluateAchievements, tierOf } from '../src/store/achievements.ts'
import { seriesMembers, seriesRoot } from '../src/store/series.ts'
import { isAdult, type StoreCtx } from '../src/store/visibility.ts'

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
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

const run = (state: State, ...actions: Action[]) =>
  actions.reduce((s, a) => {
    const next = gameReducer(s, a, getEnv(s, games, meta) ?? { meta })
    if (next.lastError) throw new Error(`${a.type}: ${next.lastError.code}`)
    return next
  }, state)
const open = (mode: Mode = 'unlimited', money?: number) =>
  run(createInitialState(), { type: 'START_RUN', seed: 'WAIL-TSTA', days: null, mode, money })
const ctxOf = (state: State): StoreCtx => ({ games, env: getEnv(state, games, meta)!, state })
const buy = (state: State, ...list: Game[]) =>
  run(state, ...list.map((g): Action => ({ type: 'ADD_TO_CART', gameId: g.id })), { type: 'CHECKOUT' })
const refund = (state: State, g: Game) => run(state, { type: 'REFUND', gameId: g.id })
const wish = (state: State, g: Game) => run(state, { type: 'WISHLIST_ADD', gameId: g.id })
const advanceTo = (state: State, day: number) => {
  let s = state
  while (s.today < day) s = run(s, { type: 'NEXT_DAY' })
  return s
}

const base = open()
const start = base.run!.startDay
const { pricer, gamesById } = ctxOf(base).env
const released = (day: number) => games.filter((g) => pricer.priceOn(g.id, day) !== null)
const priceOf = (g: Game, day: number) => pricer.priceOn(g.id, day)!

const evaluate = (state: State) => evaluateAchievements(ctxOf(state))
const routeOf = (metric: AchievementMetric) => meta.achievements.routes.find((r) => r.metric === metric)!
const pickBy = (state: State, metric: AchievementMetric) =>
  evaluate(state).find((a) => a.id === routeOf(metric).id)!
const val = (state: State, metric: AchievementMetric) => pickBy(state, metric).value

function search(label: string, test: (g: Game, day: number) => boolean, span = 200) {
  for (let day = start; day < start + span; day++) {
    const game = released(day).find((g) => test(g, day))
    if (game) return { game, day }
  }
  throw new Error(`找不到樣本：${label}`)
}

console.log('種子 WAIL-TSTA')
console.log('tierOf')
for (const route of meta.achievements.routes) {
  const { thresholds, direction, id } = route
  const step = direction === 'gte' ? -1 : 1
  const ok = thresholds.every(
    (t, i) => tierOf(t, thresholds, direction) === i + 1 && tierOf(t + step, thresholds, direction) === i,
  )
  assert(ok, `${id} ${direction} ${thresholds.join('/')} 邊界`)
}
assert(tierOf(0, [10, 3, 0], 'lte') === 3 && tierOf(0.01, [10, 3, 0], 'lte') === 2, 'lte 門檻為 0')
assert(meta.achievements.routes.length === 19, '19 條路線')

console.log('沒有任何購買')
const blank = evaluate(base)
assert(blank.every((a) => a.tier === 0), '全部未達成')
assert(
  isDeepStrictEqual(
    blank.filter((a) => !a.evaluable).map((a) => a.id),
    [routeOf('costPerHour').id, routeOf('balancePct').id],
  ),
  '只有 CP 值與預算大師不可評估',
)

console.log('peakOwned')
const [a, b, c, d] = released(start)
const t0 = buy(base, a, b)
const t1 = buy(refund(advanceTo(t0, start + 1), a), c, d)
assert(val(t0, 'peakOwned') === 2, '第一天 2 款')
assert(val(t1, 'peakOwned') === 3, '退款當天起不再計入（3 而非 4）')
const t2 = buy(advanceTo(t1, start + 2), a)
assert(val(t2, 'peakOwned') === 4, '再買後最大值 4')
const t3 = refund(advanceTo(t2, start + 3), b)
assert(val(t3, 'peakOwned') === 4, '之後退款不降低歷來最大值')

console.log('maxIn7Days')
let week = buy(base, a)
for (const [offset, g] of [[2, b], [6, c], [7, d]] as const) week = buy(advanceTo(week, start + offset), g)
assert(val(week, 'maxIn7Days') === 3, '第 1、3、7、8 天購買 → 3')
const apart = buy(advanceTo(buy(base, a), start + 7), b)
assert(val(apart, 'maxIn7Days') === 1, '第 1、8 天購買 → 1')
assert(val(refund(week, d), 'maxIn7Days') === 3, '退款第 8 天後第 1、3、7 天仍為 3')
assert(val(refund(buy(base, a, b), a), 'maxIn7Days') === 1, '退款的購買不計')

console.log('擁有類')
const { rules } = meta.achievements
const ownedCases: [AchievementMetric, (g: Game) => boolean][] = [
  ['ownedOverwhelming', (g) => {
    const rank = ratingRank(g.ratingPercent, g.reviewCount, meta)
    return rank !== null && meta.ratingLevels[rank].id === 'overwhelmingly_positive'
  }],
  ['ownedTierA', (g) => g.tier === 'A'],
  ['ownedIndieGems', (g) =>
    (g.tier === 'D' || g.tier === 'E') && g.ratingPercent >= 85 && g.reviewCount < 1500],
  ['ownedPartyMeme', (g) => g.tags.includes('party') || g.tags.includes('meme')],
  ['ownedFlops', (g) => g.ratingPercent < rules.flopBelowPercent],
  ['ownedAdult', isAdult],
]
for (const [metric, match] of ownedCases) {
  const yes = released(start).find(match)!
  const no = released(start).find((g) => !match(g))!
  assert(val(buy(base, no), metric) === 0, `${metric} 不符合者不計（${no.id}）`)
  assert(val(buy(base, yes, no), metric) === 1, `${metric} 符合者計 1（${yes.id}）`)
}
const adult = released(start).find(isAdult)!
assert(!base.settings.showAdult && val(buy(base, adult), 'ownedAdult') === 1, '成人向開關關閉仍計入')

console.log('買入類')
function checkBuy(metric: AchievementMetric, test: (g: Game, day: number) => boolean) {
  for (const [expected, label] of [[true, '符合'], [false, '不符合']] as const) {
    const s = search(`${metric} ${label}`, (g, day) => test(g, day) === expected)
    const bought = buy(advanceTo(base, s.day), s.game)
    assert(val(bought, metric) === (expected ? 1 : 0), `${metric} ${label}（${s.game.id}）`)
    if (expected) assert(val(refund(bought, s.game), metric) === 0, `${metric} 退款後不計`)
  }
}
checkBuy('lowBuys', (g, day) => pricer.isHistoricalLow(g.id, day))
checkBuy('deepBuys', (g, day) => priceOf(g, day).discount >= 70)
checkBuy('fullPriceBuys', (g, day) => priceOf(g, day).discount === 0)
checkBuy('festivalBuys', (_, day) => eventsOnDay(day, meta).length > 0)

const low = search('願望單史低', (g, day) => pricer.isHistoricalLow(g.id, day))
const high = search('願望單非史低', (g, day) => !pricer.isHistoricalLow(g.id, day))
const atLow = advanceTo(base, low.day)
const wished = buy(wish(atLow, low.game), low.game)
assert(val(wished, 'wishLowBuys') === 1, '願望單以史低買入計 1')
assert(val(buy(atLow, low.game), 'wishLowBuys') === 0, '史低但不在願望單不計')
assert(
  val(buy(wish(advanceTo(base, high.day), high.game), high.game), 'wishLowBuys') === 0,
  '願望單但非史低不計',
)
assert(val(refund(wished, low.game), 'wishLowBuys') === 0, '退款後不計')

console.log('退款與再買')
function rebuy(cheaper: boolean) {
  const gap = (g: Game, day: number) => {
    const paid = priceOf(g, day).price
    return [1, 2, 3].find((k) => {
      const next = priceOf(g, day + k).price
      return cheaper ? next < paid : next > paid
    })
  }
  const s = search(cheaper ? '更低價買回' : '更高價買回', (g, day) => gap(g, day) !== undefined)
  const first = buy(advanceTo(base, s.day), s.game)
  const gone = refund(advanceTo(first, s.day + gap(s.game, s.day)!), s.game)
  return { gone, again: buy(gone, s.game) }
}
const cheap = rebuy(true)
assert(val(cheap.gone, 'refundCount') === 1 && val(cheap.gone, 'rebuyCheaper') === 0, '只退款不算買回')
assert(val(cheap.again, 'refundCount') === 1 && val(cheap.again, 'rebuyCheaper') === 1, '更低價買回計 1')
const dear = rebuy(false)
assert(val(dear.again, 'refundCount') === 1 && val(dear.again, 'rebuyCheaper') === 0, '更高價買回不計')

console.log('dropAfterBuy')
const drops = (g: Game, day: number) =>
  [1, 2, 3].some((k) => priceOf(g, day + k).price <= priceOf(g, day).price * 0.7)
const drop = search('3 天內大降價', drops)
const bought = buy(advanceTo(base, drop.day), drop.game)
assert(val(bought, 'dropAfterBuy') === 0, '不偷看未來')
assert(val(advanceTo(bought, drop.day + 3), 'dropAfterBuy') === 1, `3 天內降價 ≥30% 計 1（${drop.game.id}）`)
const flat = search('3 天內沒有大降價', (g, day) => !drops(g, day))
const steady = advanceTo(buy(advanceTo(base, flat.day), flat.game), flat.day + 4)
assert(val(steady, 'dropAfterBuy') === 0, `沒有大降價不計（${flat.game.id}）`)

console.log('costPerHour')
const two = pickBy(buy(base, a, b), 'costPerHour')
assert(!two.evaluable && two.value === null && two.tier === 0 && two.progress === 0, '少於 3 款不可評估')
const three = buy(base, a, b, c)
const cost = pickBy(three, 'costPerHour')
const hand = sum(three.purchases.map((p) => p.price)) / (a.playHours + b.playHours + c.playHours)
assert(cost.evaluable && Math.abs(cost.value! - hand) < 1e-9, `3 款可評估且與手算一致（${hand.toFixed(2)}）`)
assert(cost.tier === tierOf(hand, routeOf('costPerHour').thresholds, 'lte'), 'tier 與手算一致')

console.log('balancePct')
const settle = (s: State) => run(s, { type: 'SETTLE' })
const limited = buy(open('default'), a)
assert(!pickBy(limited, 'balancePct').evaluable, '進行中不可評估')
const left = limited.wallet!
const pct = (left / meta.modes.default.startMoney) * 100
assert(Math.abs(val(settle(limited), 'balancePct')! - pct) < 1e-9, `結算後與手算一致（${pct.toFixed(2)}%）`)
const refunded = settle(refund(limited, a))
assert(Math.abs(val(refunded, 'balancePct')! - 100) < 1e-9, '退款後餘額比例 100%')
assert(!pickBy(settle(buy(base, a)), 'balancePct').evaluable, '無限金錢不可評估')
const cart: Game[] = []
let total = 0
for (const g of released(start)) {
  if (total >= meta.modes.custom.minMoney) break
  cart.push(g)
  total += priceOf(g, start).price
}
const broke = settle(buy(open('custom', total), ...cart))
const zero = pickBy(broke, 'balancePct')
assert(broke.wallet === 0 && zero.value === 0 && zero.tier === 3, '餘額 0 為金階')

console.log('seriesComplete')
const releasedOf = (g: Game) =>
  seriesMembers(g.id, gamesById).filter((m) => toDay(m.releaseDate) <= start)
const root = games.find((g) => seriesRoot(g.id, gamesById) === g.id && releasedOf(g).length >= 2)!
const members = releasedOf(root)
const complete = buy(base, ...members)
assert(val(complete, 'seriesComplete') === 1, `買齊已發售 ${members.length} 款為 1（${root.id}）`)
assert(val(buy(base, ...members.slice(1)), 'seriesComplete') === 0, '少買一款為 0')
// 本種子起始日之後的新作不一定存在，另外補一款未發售續作
const future: Game = {
  ...members[members.length - 1],
  id: 'test-future', prevId: members[members.length - 1].id, entryType: 'sequel',
  releaseDate: fromDay(start + 400),
}
const extended = [...games, future]
const withFuture = evaluateAchievements({
  games: extended, env: createEnv(extended, meta, base.run!.seed, start), state: complete,
})
assert(
  withFuture.find((x) => x.id === routeOf('seriesComplete').id)!.value === 1,
  '未發售成員不影響',
)

console.log('evaluateAchievements 與 diffUnlocked')
const six = buy(base, ...released(start).slice(0, 6))
const collector = pickBy(six, 'peakOwned')
const [bronze, silver, gold] = routeOf('peakOwned').thresholds
assert(collector.tier === 1 && collector.tierName === '銅' && collector.value === 6, `6 款達 ${bronze} 為銅`)
assert(collector.desc === `同時擁有 ${silver} 款遊戲` && collector.nextThreshold === silver, 'desc 換成下一階')
assert(Math.abs(collector.progress - 6 / silver) < 1e-9, 'progress 6/10')
const full = pickBy(buy(base, ...released(start).slice(0, gold)), 'peakOwned')
assert(
  full.tier === 3 && full.progress === 1 && full.nextThreshold === null && full.desc.includes(`${gold}`),
  '金階 desc 用金階門檻、progress 1',
)
assert(evaluate(six).every((x) => !x.desc.includes('{n}') && x.progress >= 0 && x.progress <= 1), '無殘留 {n}')
const payers = released(start).filter((g) => priceOf(g, start).discount === 0).slice(0, 3)
assert(pickBy(buy(base, ...payers), 'fullPriceBuys').tierName === '盤子見習', '自訂階級名稱')
const up = diffUnlocked(blank, evaluate(six))
assert(up.some((u) => u.id === collector.id && u.tier === 1), 'diffUnlocked 回傳新解鎖')
assert(up.every((u) => u.tier > blank.find((x) => x.id === u.id)!.tier), '只回傳階級上升者')
assert(diffUnlocked(evaluate(six), evaluate(six)).length === 0, '沒有變化回傳空陣列')
assert(diffUnlocked(evaluate(six), blank).length === 0, '階級下降不回傳')

console.log('修改門檻')
const changed = structuredClone(meta)
changed.achievements.routes.find((r) => r.metric === 'peakOwned')!.thresholds = [2, 4, 6]
const env = createEnv(games, changed, six.run!.seed, six.run!.startDay)
const altered = evaluateAchievements({ games, env, state: six }).find((x) => x.id === collector.id)!
assert(altered.tier === 3 && altered.desc === '同時擁有 6 款遊戲', '結果隨 meta 門檻改變')

console.log('重現性')
const replay = () => evaluate(buy(advanceTo(buy(open(), a, b, c), start + 2), d))
assert(isDeepStrictEqual(replay(), replay()), '同種子同操作結果相同')

console.log(`\ncheck:achievements：${passed} PASS、${failures} FAIL`)
if (failures > 0) process.exit(1)
