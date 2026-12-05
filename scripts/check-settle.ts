import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { toGame } from '../src/data/normalize.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { Meta } from '../src/data/types.ts'
import {
  comparisonOf, createInitialState, dayIndex, gameReducer, getEnv, settlement,
  type Action, type Mode, type State,
} from '../src/game/index.ts'
import { rulesFacts } from '../src/lib/rulesFacts.ts'
import { evaluateAchievements } from '../src/store/achievements.ts'
import { replayConfig, settleView, shareText } from '../src/store/settle.ts'
import { accountValueBar, overview } from '../src/store/statsPage.ts'
import type { StoreCtx } from '../src/store/visibility.ts'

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

const step = (state: State, action: Action) =>
  gameReducer(state, action, getEnv(state, games, meta) ?? { meta })
const run = (state: State, ...actions: Action[]) =>
  actions.reduce((s, a) => {
    const next = step(s, a)
    if (next.lastError) throw new Error(`${a.type}: ${next.lastError.code}`)
    return next
  }, state)
const ctxOf = (state: State): StoreCtx => ({ games, env: getEnv(state, games, meta)!, state })

const MODES: { mode: Mode; extra: { money?: number; limitCount?: number }; money: number | null }[] = [
  { mode: 'unlimited', extra: {}, money: null },
  { mode: 'custom', extra: { money: 54_321 }, money: 54_321 },
  { mode: 'default', extra: {}, money: meta.modes.default.startMoney },
  { mode: 'limited', extra: { limitCount: 7 }, money: meta.modes.limited.startMoney },
]
const open = (mode: Mode, extra: { money?: number; limitCount?: number } = {}, days: number | null = 30) =>
  run(createInitialState(), { type: 'START_RUN', seed: SEED, days, mode, ...extra })

// 今天買得起的遊戲，由便宜到貴
function cheapest(state: State, count: number): string[] {
  const { pricer } = getEnv(state, games, meta)!
  return games
    .flatMap((g) => {
      const info = pricer.priceOn(g.id, state.today)
      return info ? [{ id: g.id, price: info.price }] : []
    })
    .sort((a, b) => a.price - b.price || a.id.localeCompare(b.id))
    .slice(0, count)
    .map((g) => g.id)
}
const buy = (state: State, ...ids: string[]) =>
  run(state, ...ids.map((gameId): Action => ({ type: 'ADD_TO_CART', gameId })), { type: 'CHECKOUT' })
const nextDay = (state: State, count: number) =>
  run(state, ...Array.from({ length: count }, (): Action => ({ type: 'NEXT_DAY' })))

// 買 6 款分三天、退 1 款、標記 1 款已玩後結算
function play(mode: Mode, extra: { money?: number; limitCount?: number } = {}) {
  let state = open(mode, extra)
  const ids = cheapest(state, 20)
  state = buy(state, ids[0], ids[1])
  state = nextDay(state, 2)
  state = buy(state, ids[2], ids[3], ids[4])
  state = run(state, { type: 'REFUND', gameId: ids[3] }, { type: 'MARK_PLAYED', gameId: ids[0] })
  state = nextDay(state, 5)
  state = buy(state, ids[5])
  state = nextDay(state, 4)
  return { ids, state: run(state, { type: 'SETTLE' }) }
}

console.log(`種子 ${SEED}`)
console.log('run.startMoney')
for (const { mode, extra, money } of MODES) {
  const state = open(mode, extra)
  assert(state.run!.startMoney === money && state.wallet === money, `${mode} 的 startMoney = ${money}`)
}

console.log('settleView')
const { ids, state } = play('default')
const ctx = ctxOf(state)
const view = settleView(ctx)
assert(state.phase === 'ended' && view.dayIndex === dayIndex(state) && view.dayIndex === 12,
  `dayIndex = ${view.dayIndex}`)
assert(view.days === 30 && view.seed === SEED && view.startMoney === meta.modes.default.startMoney,
  'days、seed、startMoney')
assert(view.modeLabel === '系統預設', 'modeLabel 系統預設')
assert(
  ['無限金錢', '自訂金額', '系統預設', '限購 7 款'].every(
    (label, i) => settleView(ctxOf(play(MODES[i].mode, MODES[i].extra).state)).modeLabel === label,
  ),
  '四種模式的 modeLabel',
)
assert(view.owned.map((p) => p.gameId).join() === [0, 1, 2, 4, 5].map((i) => ids[i]).join(),
  'owned 依購買日由舊到新，不含退款')
assert(
  view.owned.every((p) =>
    isDeepStrictEqual(p.comparison, comparisonOf(p, ctx.env, state.settledDay!)),
  ),
  'comparison 以結算日現價計算',
)
assert(view.refunded.length === 1 && view.refunded[0].gameId === ids[3], 'refunded 為退款紀錄')
assert(isDeepStrictEqual(view.refunded, settlement(state, ctx.env).refunded), 'refunded 與 settlement 一致')
assert(isDeepStrictEqual(view.overview, overview(ctx)), 'overview 與 statsPage.overview 一致')
assert(isDeepStrictEqual(view.accountValue, accountValueBar(ctx)), 'accountValue 與 accountValueBar 一致')

const all = evaluateAchievements(ctx)
const budget = (s: State) => evaluateAchievements(ctxOf(s)).find((a) => a.id === 'budget')!
assert(budget(state).evaluable, '有限金額模式的預算大師可評估')
assert(!budget(play('unlimited').state).evaluable, '無限金錢的預算大師不可評估')
assert(view.unlocked.length > 0 && view.unlocked.every((a) => a.tier >= 1), 'unlocked 只含已解鎖')
assert(view.unlocked.length === all.filter((a) => a.tier > 0).length, 'unlocked 不漏')
assert(view.unlocked.every((a, i) => i === 0 || view.unlocked[i - 1].tier >= a.tier),
  `unlocked 依階數由高到低（${view.unlocked.map((a) => `${a.zh}${a.tier}`).join('、')}）`)
assert(view.unlockedCount === all.reduce((t, a) => t + a.tier, 0), `unlockedCount = ${view.unlockedCount}`)
assert(view.totalTiers === meta.achievements.routes.length * 3, `totalTiers = ${view.totalTiers}`)
const empty = settleView(ctxOf(run(open('default'), { type: 'SETTLE' })))
assert(empty.owned.length === 0 && empty.refunded.length === 0 && empty.dayIndex === 1, '無購買也能結算')

console.log('replayConfig')
for (const { mode, extra } of MODES) {
  const original = run(play(mode, extra).state, { type: 'SET_SHOW_ADULT', value: true })
  const config = replayConfig(original)
  const again = run(original, { type: 'RESET' }, config)
  assert(
    again.phase === 'playing' &&
      isDeepStrictEqual(again.run, original.run) &&
      again.today === original.run!.startDay &&
      again.wallet === original.run!.startMoney &&
      again.purchases.length === 0 &&
      again.settings.showAdult,
    `${mode}：同種子重玩得到相同的局`,
  )
  assert(
    'money' in config === (mode === 'custom' || mode === 'default') &&
      'limitCount' in config === (mode === 'limited'),
    `${mode}：只帶需要的欄位`,
  )
}
let extended = nextDay(open('default', {}, 10), 10)
extended = run(extended, { type: 'EXTEND_RUN', days: meta.runLength.extendOptions[2] }, { type: 'SETTLE' })
const replayed = run(extended, { type: 'RESET' }, replayConfig(extended))
assert(replayed.run!.days === 10 && replayed.run!.startDay === extended.run!.startDay,
  '延長過的局：重玩回到原局長與相同起始日')
const endless = run(open('default', {}, null), { type: 'SETTLE' })
assert(run(endless, { type: 'RESET' }, replayConfig(endless)).run!.days === null, '無上限的局重玩仍無上限')

console.log('shareText')
const text = shareText(state, view.overview)
console.log(`  ${text}`)
const nt = (n: number) => `NT$${n.toLocaleString('zh-TW')}`
assert(
  [
    SEED, `${view.dayIndex} 天`, '系統預設', `擁有 ${view.overview.ownedCount} 款`,
    `實付 ${nt(view.overview.spent)}`, `省下 ${nt(view.overview.savedAmount)}`,
    `（${Math.round(view.overview.savedPct)}%）`,
  ].every((part) => text.includes(part)) && !text.includes('\n'),
  '一行文字含種子與關鍵數字',
)

console.log('rulesFacts')
const facts = rulesFacts(meta)
assert(facts.refundWindowDays === meta.refund.windowDays, `退款天數 ${facts.refundWindowDays}`)
assert(
  facts.defaultMoney === meta.modes.default.startMoney &&
    facts.customMin === meta.modes.custom.minMoney &&
    facts.customMax === meta.modes.custom.maxMoney &&
    facts.limitedDefault === meta.modes.limited.defaultCount &&
    facts.limitedMin === meta.modes.limited.minCount &&
    facts.limitedMax === meta.modes.limited.maxCount &&
    facts.limitedMoney === meta.modes.limited.startMoney,
  '模式金額與範圍',
)
assert(
  isDeepStrictEqual(facts.presets, meta.runLength.presets) &&
    facts.defaultDays === meta.runLength.default &&
    facts.minDays === meta.runLength.minDays &&
    isDeepStrictEqual(facts.extendOptions, meta.runLength.extendOptions),
  '快捷天數、預設天數、最少天數、延長選項',
)
assert(
  facts.events.length === meta.events.length &&
    facts.events.every((e, i) => e.zh === meta.events[i].zh),
  `節日表 ${facts.events.length} 筆，中文名一致`,
)
const winter = facts.events.find((e) => e.id === 'winter')!
assert(winter.dateText === '12/18–隔年 1/3' && winter.days === 17 && winter.scaleZh === '大型',
  `跨年節日：${winter.dateText}（${winter.days} 天）`)
assert(facts.routeCount === meta.achievements.routes.length && facts.totalTiers === view.totalTiers,
  '成就路線數與總階數')
assert(
  facts.noDiscountDays === meta.newRelease.noDiscountDays &&
    facts.showcaseDays === meta.newRelease.showcaseDays &&
    facts.preHistoryDays === meta.preHistoryDays &&
    isDeepStrictEqual(facts.flashPerDay, meta.flashDeal.perDay) &&
    facts.nearLowPercent === Math.round(meta.pricing.nearLowRatio * 100),
  '閃購數量、免折扣天數、新品天數、接近史低比例、預歷史天數',
)
const changed = structuredClone(meta)
changed.refund.windowDays = 9
changed.runLength.default = 45
const other = rulesFacts(changed)
assert(other.refundWindowDays === 9 && other.defaultDays === 45, '修改 meta 後結果跟著變')

console.log('ended 階段')
const rejected: Action[] = [
  { type: 'START_RUN', seed: SEED, days: 30, mode: 'default' },
  { type: 'NEXT_DAY' },
  { type: 'EXTEND_RUN', days: 10 },
  { type: 'SETTLE' },
  { type: 'ADD_TO_CART', gameId: ids[10] },
  { type: 'REMOVE_FROM_CART', gameId: ids[10] },
  { type: 'CLEAR_CART' },
  { type: 'CHECKOUT' },
  { type: 'REFUND', gameId: ids[5] },
  { type: 'WISHLIST_ADD', gameId: ids[10] },
  { type: 'WISHLIST_REMOVE', gameId: ids[10] },
  { type: 'MARK_PLAYED', gameId: ids[1] },
  { type: 'UNMARK_PLAYED', gameId: ids[0] },
]
for (const action of rejected) {
  const after = step(state, action)
  assert(
    after.lastError?.code === 'INVALID_PHASE' &&
      isDeepStrictEqual({ ...after, lastError: null }, { ...state, lastError: null }),
    `${action.type} 被拒絕`,
  )
}
assert(step(state, { type: 'SET_SHOW_ADULT', value: true }).settings.showAdult, 'SET_SHOW_ADULT 可用')
assert(step(state, { type: 'RESET' }).phase === 'setup', 'RESET 可用')

console.log(`\n${passed} 通過，${failures} 失敗`)
if (failures > 0) process.exit(1)
