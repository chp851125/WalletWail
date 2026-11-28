import { readFileSync } from 'node:fs'
import { toGame } from '../src/data/normalize.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { Meta } from '../src/data/types.ts'
import { eventInstances, eventsOnDay, fromDay, toDay } from '../src/engine/calendar.ts'
import { createPricer, type Pricer } from '../src/engine/pricing.ts'
import { rand } from '../src/engine/rng.ts'
import { createRunConfig } from '../src/engine/run.ts'

const SEEDS = ['WAIL-TST1', 'WAIL-TST2', 'WAIL-TST3']
const RUN_DAYS = 365
const DEEP_DISCOUNT = 60
const MEGA_DISCOUNT = 80

const readData = (file: string) => readFileSync(new URL(`../public/data/${file}`, import.meta.url))
const meta = JSON.parse(readData('meta.json').toString('utf-8').replace(/^﻿/, '')) as Meta
const games = parseTable(decodeBytes(new Uint8Array(readData('games.tsv')).buffer))
  .slice(1)
  .map((row) => toGame(row, meta))

let failures = 0
function assert(ok: boolean, label: string, details: string[] = []) {
  console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${label}`)
  if (ok) return
  failures++
  for (const line of details.slice(0, 5)) console.log(`         ${line}`)
}

const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(1)}%`
const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const sample = <T>(list: T[], count: number, key: string) =>
  [...list.entries()]
    .sort((a, b) => rand(key, a[0]) - rand(key, b[0]))
    .slice(0, count)
    .map(([, item]) => item)

function checkDeterminism(seed: string, startDay: number, pricer: Pricer) {
  const ids = sample(games, 20, `${seed}|games`).map((g) => g.id)
  const days = sample(range(startDay - 365, startDay + RUN_DAYS - 1), 30, `${seed}|days`)
  const snapshot = (p: Pricer, idList: string[], dayList: number[]) =>
    new Map(idList.flatMap((id) => dayList.map((d) => [`${id}@${d}`, JSON.stringify(p.priceOn(id, d))])))
  const base = snapshot(pricer, ids, days)
  // 反向查詢，確認結果與呼叫順序無關
  const again = snapshot(
    createPricer(games, meta, seed, startDay), [...ids].reverse(), [...days].reverse(),
  )
  const same = [...base].filter(([key, value]) => again.get(key) !== value).map(([key]) => key)
  assert(same.length === 0, `同種子重建結果一致（${base.size} 筆）`, same)
  const other = snapshot(createPricer(games, meta, `${seed}-X`, startDay), ids, days)
  const changed = [...base].filter(([key, value]) => other.get(key) !== value).length
  assert(changed > 0, `不同種子有差異（${changed}/${base.size} 筆不同）`)
}

function checkCaps(pricer: Pricer): number {
  const mega = games.filter((g) => pricer.capOf(g.id) >= MEGA_DISCOUNT).length
  console.log(`  cap >= 80：${mega}/${games.length}（${percent(mega, games.length)}）`)
  const low = games
    .filter((g) => meta.prehistoryGuarantee.tiers.includes(g.tier))
    .filter((g) => pricer.capOf(g.id) < meta.prehistoryGuarantee.minDiscount)
  assert(low.length === 0, 'A、B 級 cap 皆 >= 60', low.map((g) => g.id))
  return mega / games.length
}

function checkReleaseWindow(pricer: Pricer) {
  const priced: string[] = []
  const discounted: string[] = []
  for (const game of games) {
    const release = toDay(game.releaseDate)
    for (const day of [release - 365, release - 30, release - 1]) {
      if (pricer.priceOn(game.id, day) !== null) priced.push(`${game.id} ${fromDay(day)}`)
    }
    for (const day of range(release, release + meta.newRelease.noDiscountDays - 1)) {
      if (pricer.discountOn(game.id, day).discount !== 0) {
        discounted.push(`${game.id} ${fromDay(day)}`)
      }
    }
  }
  assert(priced.length === 0, '發售前 priceOn 為 null', priced)
  assert(discounted.length === 0, '發售後 90 天內 discount 皆為 0', discounted)
}

function checkEventOnly(pricer: Pricer, startDay: number) {
  const targets = games.filter((g) => g.saleBehavior === 'event_only')
  const wrong: string[] = []
  let checked = 0
  for (const day of range(startDay - meta.preHistoryDays, startDay + RUN_DAYS - 1)) {
    if (eventsOnDay(day, meta).length > 0) continue
    const flash = pricer.flashDealsOn(day)
    for (const game of targets) {
      const info = pricer.priceOn(game.id, day)
      if (!info || flash.includes(game.id)) continue
      // 預歷史保證特賣是唯一例外，且只能出現在起始日之前
      if (info.source === 'guarantee' && day < startDay) continue
      checked++
      if (info.price !== game.basePrice) wrong.push(`${game.id} ${fromDay(day)} ${info.source}`)
    }
  }
  assert(wrong.length === 0, `event_only 非節日非閃購皆原價（${targets.length} 款，${checked} 筆）`, wrong)
}

function checkLowest(seed: string, pricer: Pricer, startDay: number) {
  const end = startDay + RUN_DAYS - 1
  const released = games.filter((g) => toDay(g.releaseDate) <= startDay)
  const wrong: string[] = []
  for (const game of sample(released, 30, `${seed}|low`)) {
    const from = Math.max(toDay(game.releaseDate), startDay - meta.preHistoryDays)
    for (const until of [startDay, startDay + 180, end]) {
      const low = pricer.lowestUntil(game.id, until)
      const min = Math.min(...range(from, until).map((d) => pricer.priceOn(game.id, d)!.price))
      if (low?.price !== min || pricer.priceOn(game.id, low.day)!.price !== min) {
        wrong.push(`${game.id} until ${fromDay(until)}`)
      }
    }
  }
  assert(wrong.length === 0, 'lowestUntil 不高於起點以來任一天價格（抽樣 30 款）', wrong)
}

function printStats(pricer: Pricer, startDay: number) {
  const days = range(startDay, startDay + RUN_DAYS - 1)
  const runCounts = [0, 0, 0, 0]
  let totalRuns = 0
  let everMega = 0
  for (const game of games) {
    let runs = 0
    let inRun = false
    let mega = false
    for (const day of days) {
      const { discount } = pricer.discountOn(game.id, day)
      if (discount >= DEEP_DISCOUNT && !inRun) runs++
      inRun = discount >= DEEP_DISCOUNT
      mega ||= discount >= MEGA_DISCOUNT
    }
    totalRuns += runs
    runCounts[Math.min(runs, 3)]++
    if (mega) everMega++
  }
  const dist = ['0 次', '1 次', '2 次', '3 次以上']
    .map((label, i) => `${label} ${percent(runCounts[i], games.length)}`)
    .join(' / ')
  console.log(`  折扣 >= 60 檔次：平均 ${(totalRuns / games.length).toFixed(2)}；${dist}`)

  const onSale = days.map((d) => pricer.onSale(d).length)
  const mega = days.map(
    (d) => games.filter((g) => pricer.discountOn(g.id, d).discount >= MEGA_DISCOUNT).length,
  )
  const flash = days.map((d) => pricer.flashDealsOn(d).length)
  const [min, max] = [Math.min(...flash), Math.max(...flash)]
  const [low, high] = meta.flashDeal.perDay
  console.log(`  平均每天特賣款數：${average(onSale).toFixed(1)}（最少 ${Math.min(...onSale)}，最多 ${Math.max(...onSale)}）`)
  console.log(`  平均每天折扣 >= 80 款數：${average(mega).toFixed(1)}`)
  console.log(
    `  每日閃購數皆在 ${low}–${high}：${min >= low && max <= high ? '是' : '否'}（實際 ${min}–${max}，平均 ${average(flash).toFixed(2)}）`,
  )
  console.log(`  期間內出現過折扣 >= 80 的遊戲：${everMega}/${games.length}（${percent(everMega, games.length)}）`)
}

function checkRunConfig() {
  console.log('\n=== createRunConfig ===')
  for (const days of [10, 30, 60, 365]) {
    const needLarge = days >= meta.runLength.guaranteeLargeEventIfDaysAtLeast
    const noEvent: string[] = []
    const noLarge: string[] = []
    const starts = new Set<number>()
    for (let i = 0; i < 100; i++) {
      const { seed, startDay } = createRunConfig(`RUN-${days}-${i}`, days, meta)
      const events = eventInstances(startDay, startDay + days - 1, meta)
      starts.add(startDay)
      if (events.length === 0) noEvent.push(`${seed} ${fromDay(startDay)}`)
      if (!events.some((e) => e.event.scale === 'large')) noLarge.push(`${seed} ${fromDay(startDay)}`)
    }
    console.log(`  days=${days}：100 個種子，${starts.size} 個不同起始日，含大型節日 ${100 - noLarge.length}`)
    assert(noEvent.length === 0, `days=${days} 局內皆含節日`, noEvent)
    if (needLarge) assert(noLarge.length === 0, `days=${days} 局內皆含大型節日`, noLarge)
  }
}

console.log(`遊戲 ${games.length} 款，局長 ${RUN_DAYS} 天`)
const capRatios = SEEDS.map((seed) => {
  const { startDay } = createRunConfig(seed, RUN_DAYS, meta)
  const pricer = createPricer(games, meta, seed, startDay)
  console.log(`\n=== ${seed}（起始日 ${fromDay(startDay)}）===`)
  checkDeterminism(seed, startDay, pricer)
  const ratio = checkCaps(pricer)
  checkReleaseWindow(pricer)
  checkEventOnly(pricer, startDay)
  checkLowest(seed, pricer, startDay)
  printStats(pricer, startDay)
  return ratio
})
console.log(`\n三個種子平均 cap >= 80 比例：${(average(capRatios) * 100).toFixed(1)}%（目標約 20%）`)
checkRunConfig()

console.log(failures === 0 ? '\n全部檢查通過' : `\n失敗 ${failures} 項`)
process.exitCode = failures === 0 ? 0 : 1
