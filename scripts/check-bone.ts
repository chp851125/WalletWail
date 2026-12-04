import { readFileSync } from 'node:fs'
import { toGame } from '../src/data/normalize.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { Meta } from '../src/data/types.ts'
import { fromDay, toDay } from '../src/engine/calendar.ts'
import {
  createInitialState, gameReducer, getEnv, stats, type Action, type State,
} from '../src/game/index.ts'
import { evaluateAchievements } from '../src/store/achievements.ts'
import {
  boneSections, defaultBoneOptions, expirySummary, type BoneOptions, type BoneSort,
} from '../src/store/bone.ts'
import type { StoreItem } from '../src/store/filters.ts'
import { activeEvents } from '../src/store/home.ts'
import { accountValueBar } from '../src/store/statsPage.ts'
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

const step = (state: State, action: Action) =>
  gameReducer(state, action, getEnv(state, games, meta) ?? { meta })
const run = (state: State, ...actions: Action[]) =>
  actions.reduce((s, a) => {
    const next = step(s, a)
    if (next.lastError) throw new Error(`${a.type}: ${next.lastError.code}`)
    return next
  }, state)
const ctxOf = (state: State): StoreCtx => ({ games, env: getEnv(state, games, meta)!, state })
const open = (days: number | null = null) =>
  run(createInitialState(), { type: 'START_RUN', seed: 'WAIL-TSTA', days, mode: 'unlimited' })
const sections = (state: State, patch: Partial<BoneOptions> = {}) =>
  boneSections(ctxOf(state), { ...defaultBoneOptions, ...patch })
const all = (s: ReturnType<typeof sections>) => [...s.mega, ...s.bone]
const ids = (items: StoreItem[]) => items.map((i) => i.game.id).join()

// 往後推進到條件成立，最多 365 天
function advanceUntil(state: State, test: (s: State) => boolean): State | null {
  let current = state
  for (let i = 0; i <= 365; i++) {
    if (test(current)) return current
    current = run(current, { type: 'NEXT_DAY' })
  }
  return null
}

console.log('種子 WAIL-TSTA')
const { bone: boneAt, mega: megaAt } = meta.pricing.levels
const start = advanceUntil(open(), (s) => sections(s).mega.length > 0 && sections(s).bone.length > 1)!
const base = sections(start)
console.log(`boneSections（${fromDay(start.today)}：神骨折 ${base.mega.length}、骨折 ${base.bone.length}）`)
assert(base.mega.every((i) => i.discount >= megaAt), `mega 折扣皆 ≥ ${megaAt}`)
assert(
  base.bone.every((i) => i.discount >= boneAt && i.discount < megaAt),
  `bone 折扣皆在 ${boneAt}–${megaAt - 1}`,
)
assert(new Set(all(base).map((i) => i.game.id)).size === all(base).length, '兩組不重疊')
assert(base.total === base.mega.length + base.bone.length, `total 等於兩組加總（${base.total}）`)
const env = ctxOf(start).env
assert(
  all(base).every(
    (i) =>
      toDay(i.game.releaseDate) <= start.today &&
      env.pricer.priceOn(i.game.id, start.today)!.discount === i.discount,
  ),
  '只含今天已發售的遊戲且折扣相符',
)

const byId = (a: StoreItem, b: StoreItem) => (a.game.id < b.game.id ? -1 : 1)
const ORDERS: Record<BoneSort, (a: StoreItem, b: StoreItem) => number> = {
  discount: (a, b) => b.discount - a.discount || a.price - b.price || byId(a, b),
  price: (a, b) => a.price - b.price || byId(a, b),
  rating: (a, b) => b.game.ratingPercent - a.game.ratingPercent || byId(a, b),
  popular: (a, b) => b.game.reviewCount - a.game.reviewCount || byId(a, b),
}
for (const sort of Object.keys(ORDERS) as BoneSort[]) {
  const result = sections(start, { sort })
  const ordered = [result.mega, result.bone].every((list) =>
    list.every((item, i) => i === 0 || ORDERS[sort](list[i - 1], item) < 0),
  )
  assert(ordered && result.total === base.total, `排序 ${sort} 順序正確`)
}

const target = all(base)[0].game.id
const bought = run(start, { type: 'ADD_TO_CART', gameId: target }, { type: 'CHECKOUT' })
const shown = sections(bought)
const hidden = sections(bought, { hideOwned: true })
assert(
  all(shown).some((i) => i.game.id === target && i.owned) &&
    !all(hidden).some((i) => i.game.id === target) &&
    hidden.total === shown.total - 1,
  'hideOwned 排除已擁有',
)

// 找一天「部分是史低、部分不是」，避免空集合讓檢查失去意義
const lowDay = advanceUntil(start, (s) => {
  const n = sections(s, { lowOnly: true }).total
  return n > 0 && n < sections(s).total
})!
const lows = sections(lowDay, { lowOnly: true })
const expectedLows = all(sections(lowDay)).filter((i) =>
  ctxOf(lowDay).env.pricer.isHistoricalLow(i.game.id, lowDay.today),
)
assert(
  lows.total > 0 && ids(all(lows)) === ids(expectedLows),
  `lowOnly 只留史低（${fromDay(lowDay.today)}：${lows.total} / ${sections(lowDay).total}）`,
)

const tag = all(base)[0].game.tags[0]
const tagged = sections(start, { tag })
const expectedTagged = all(base).filter((i) => i.game.tags.includes(tag))
assert(
  tagged.total > 0 && ids(all(tagged)) === ids(expectedTagged),
  `tag = ${tag} 只留含該標籤者（${tagged.total}）`,
)

const adultOn = (s: State) => run(s, { type: 'SET_SHOW_ADULT', value: true })
const withAdult = advanceUntil(open(), (s) => all(sections(adultOn(s))).some((i) => isAdult(i.game)))
assert(withAdult !== null, '成人向開啟時有 adult 遊戲')
assert(
  withAdult !== null && !all(sections(withAdult)).some((i) => isAdult(i.game)),
  '成人向關閉時沒有 adult 遊戲',
)

console.log('節日')
const festive = advanceUntil(open(), (s) => activeEvents(ctxOf(s)).length > 0)
assert(festive !== null, '365 天內出現節日（activeEvents 非空）')
if (festive) {
  const events = activeEvents(ctxOf(festive)).map((e) => `${e.zh}（剩 ${e.daysLeft} 天）`)
  console.log(`  ${fromDay(festive.today)}（第 ${festive.today - festive.run!.startDay + 1} 天）：${events.join('、')}`)
}

console.log('expirySummary')
const [first, second] = all(base).map((i) => i.game.id)
const two = run(
  start,
  { type: 'ADD_TO_CART', gameId: first },
  { type: 'ADD_TO_CART', gameId: second },
  { type: 'CHECKOUT' },
  { type: 'REFUND', gameId: second },
)
const ctx = ctxOf(two)
const summary = expirySummary(ctx)
const expected = stats(two, ctx.env)
const bar = accountValueBar(ctx)
assert(summary.ownedCount === 1 && summary.ownedCount === expected.ownedCount, 'ownedCount 一致')
assert(
  summary.spent === expected.spent && summary.savedAmount === expected.savedAmount,
  'spent、savedAmount 一致',
)
assert(
  summary.accountValue.min === bar.min &&
    summary.accountValue.paid === bar.paid &&
    summary.accountValue.max === bar.max,
  'accountValue 與 accountValueBar 一致',
)
const tiers = evaluateAchievements(ctx).reduce((total, a) => total + a.tier, 0)
assert(summary.unlockedCount === tiers, `unlockedCount 與階數總和一致（${tiers}）`)

console.log('到期')
let state = open(10)
let transitions = 0
const advance = (s: State) => {
  const next = step(s, { type: 'NEXT_DAY' })
  if (!s.expired && next.expired) transitions++
  return next
}
for (let i = 0; i < 9; i++) state = advance(state)
assert(expirySummary(ctxOf(state)).dayIndex === 10 && !state.expired, '第 10 天尚未到期')
const lastDay = state.today
state = advance(state)
assert(state.expired && state.today === lastDay, '再按下一天後 expired，日期不變')
state = advance(state)
assert(
  state.expired && state.lastError?.code === 'RUN_EXPIRED' && transitions === 1,
  'expired 只轉換一次',
)
state = run(state, { type: 'EXTEND_RUN', days: 10 })
assert(!state.expired && state.run!.days === 20, 'EXTEND_RUN 後回到 false')

console.log(`\n${passed} 通過，${failures} 失敗`)
if (failures > 0) process.exit(1)
