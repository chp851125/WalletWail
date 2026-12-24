import { readFileSync } from 'node:fs'
import { splitTags, toIsoDate } from '../src/data/normalize.ts'
import { parseMotif, sceneName } from '../src/cover/render.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { Meta, Tier } from '../src/data/types.ts'

const COLUMNS = [
  'id', 'name', 'tagline', 'description', 'tags', 'tier', 'basePrice', 'playHours', 'developer',
  'releaseDate', 'ratingPercent', 'reviewCount', 'saleBehavior', 'motif', 'color1', 'color2',
  'color3', 'style', 'entryType', 'prevId',
] as const
type Column = (typeof COLUMNS)[number]
type Row = Record<Column, string>

type RangedColumn = 'basePrice' | 'playHours' | 'reviewCount'
const TIER_RANGES: Record<Tier, Record<RangedColumn, [number, number]>> = {
  A: { basePrice: [1290, 2090], playHours: [20, 120], reviewCount: [20000, 400000] },
  B: { basePrice: [790, 1290], playHours: [12, 50], reviewCount: [8000, 120000] },
  C: { basePrice: [390, 790], playHours: [8, 30], reviewCount: [2000, 40000] },
  D: { basePrice: [150, 390], playHours: [3, 15], reviewCount: [300, 8000] },
  E: { basePrice: [30, 150], playHours: [1, 6], reviewCount: [10, 1500] },
}
const MIN_DESCRIPTION: Record<Tier, number> = { A: 250, B: 140, C: 54, D: 35, E: 6 }
const MAX_DESCRIPTION = 700
const DATE_RANGE = ['2023-01-01', '2026-12-31']

let errorCount = 0
let warnCount = 0
const error = (message: string) => {
  errorCount++
  console.log(`[ERROR] ${message}`)
}
const warn = (message: string) => {
  warnCount++
  console.log(`[WARN] ${message}`)
}

const readData = (file: string) => readFileSync(new URL(`../public/data/${file}`, import.meta.url))

const meta = JSON.parse(readData('meta.json').toString('utf-8').replace(/^﻿/, '')) as Meta

let text = ''
try {
  const bytes = readData('games.tsv')
  text = decodeBytes(new Uint8Array(bytes).buffer)
} catch (e) {
  error(e instanceof Error ? e.message : String(e))
  process.exit(1)
}

const dataRows = parseTable(text).slice(1)
const rows: Row[] = []
const unknownTags = new Map<string, number>()
let paddedRows = 0
let nonIsoDates = 0

dataRows.forEach((cells, index) => {
  const label = cells[0]?.trim() || `第${index + 2}列`
  if (cells.some((c) => c !== c.trim())) paddedRows++
  if (cells.length !== COLUMNS.length) {
    error(`${label} 欄位數 ${cells.length}≠${COLUMNS.length}`)
    return
  }
  rows.push(Object.fromEntries(COLUMNS.map((c, i) => [c, cells[i].trim()])) as Row)
})

const byId = new Map<string, Row>()
const names = new Set<string>()
for (const row of rows) {
  if (byId.has(row.id)) error(`${row.id} id 重複`)
  else byId.set(row.id, row)
  if (names.has(row.name)) error(`${row.id} name 重複：${row.name}`)
  names.add(row.name)
}

const isTier = (value: string): value is Tier => Object.hasOwn(TIER_RANGES, value)
const idNumber = (id: string) => Number(id.replace(/\D/g, ''))
const days = (iso: string) => Date.parse(iso) / 86_400_000

for (const row of rows) {
  const { id } = row
  const codes: [Column, string[]][] = [
    ['tier', Object.keys(meta.tiers)],
    ['saleBehavior', Object.keys(meta.saleBehaviors)],
    ['style', Object.keys(meta.coverStyles)],
    ['entryType', ['original', 'sequel', 'spinoff']],
  ]
  for (const [column, allowed] of codes) {
    if (!allowed.includes(row[column])) error(`${id} ${column} 不合法：「${row[column]}」`)
  }

  for (const column of ['basePrice', 'playHours', 'reviewCount', 'ratingPercent'] as const) {
    if (!/^-?\d+$/.test(row[column])) {
      error(`${id} ${column} 不是整數：「${row[column]}」`)
      continue
    }
    const value = Number(row[column])
    if (column === 'ratingPercent') {
      if (value < 20 || value > 99) error(`${id} ratingPercent ${value} 超出 20–99`)
    } else if (isTier(row.tier)) {
      const [min, max] = TIER_RANGES[row.tier][column]
      if (value < min || value > max) {
        error(`${id} ${column} ${value} 超出 ${row.tier} 級範圍 ${min}–${max}`)
      }
    }
  }

  const scene = sceneName(row.motif)
  if (!scene && !parseMotif(row.motif)) error(`${id} motif 不合法（背景/構圖/物件+物件，或 scene/場景）：「${row.motif}」`)
  if ((row.tier === 'A') !== (scene !== null) || (row.style === 'epic') !== (scene !== null)) error(`${id} 只有 A 級使用 epic 與 scene/場景，且必須使用`)

  for (const column of ['color1', 'color2', 'color3'] as const) {
    if (!/^#[0-9a-f]{6}$/i.test(row[column])) error(`${id} ${column} 不是 #RRGGBB：「${row[column]}」`)
  }

  const date = toIsoDate(row.releaseDate)
  if (!date) error(`${id} releaseDate 無法解析：「${row.releaseDate}」`)
  else {
    if (date !== row.releaseDate) nonIsoDates++
    if (date < DATE_RANGE[0] || date > DATE_RANGE[1]) {
      error(`${id} releaseDate ${date} 不在 ${DATE_RANGE.join(' 至 ')}`)
    }
  }

  const tags = splitTags(row.tags)
  const validTags = tags.filter((t) => Object.hasOwn(meta.tags, t))
  for (const tag of tags) {
    if (!validTags.includes(tag)) unknownTags.set(tag, (unknownTags.get(tag) ?? 0) + 1)
  }
  if (new Set(validTags).size < 2) error(`${id} 有效 tag 少於 2 個`)
  if (validTags.includes('meme') && validTags.includes('adult')) error(`${id} 同時含 meme 與 adult`)
  if (row.style === 'janky' && !validTags.includes('meme')) error(`${id} janky 但沒有 meme tag`)

  if (row.entryType === 'original' && row.prevId) error(`${id} original 卻有 prevId ${row.prevId}`)
  if (row.entryType === 'sequel' || row.entryType === 'spinoff') {
    const prev = byId.get(row.prevId)
    if (!prev) error(`${id} prevId 不存在：「${row.prevId}」`)
    else {
      if (idNumber(prev.id) > idNumber(id)) error(`${id} 前作 ${prev.id} 的 id 比自己大`)
      if (Number(prev.ratingPercent) < 85) {
        error(`${id} 前作 ${prev.id} ratingPercent ${prev.ratingPercent} 小於 85`)
      }
      const prevDate = toIsoDate(prev.releaseDate)
      if (date && prevDate && days(date) - days(prevDate) < 180) {
        error(`${id} 發售日與前作 ${prev.id} 相差 ${days(date) - days(prevDate)} 天（少於 180）`)
      }
      if (row.style !== prev.style && row.style !== 'epic' && prev.style !== 'epic') error(`${id} style ${row.style} 與前作 ${prev.id}（${prev.style}）不同`)
      // tier 字母越後面代表越低
      if (row.entryType === 'sequel' && row.tier > prev.tier) {
        error(`${id} sequel tier ${row.tier} 低於前作 ${prev.id}（${prev.tier}）`)
      }
    }
  }
}

if (unknownTags.size > 0) {
  const list = [...unknownTags].sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t}×${n}`)
  warn(`不在 meta.tags 的 tag：${list.join('、')}`)
}
for (const row of rows) {
  const length = [...row.description.replaceAll('\\n', '')].length
  if (isTier(row.tier) && (length < MIN_DESCRIPTION[row.tier] || length > MAX_DESCRIPTION)) {
    warn(`${row.id} description 長度 ${length}`)
  }
  if ([...row.tagline].length > 100) warn(`${row.id} tagline 超過 100 字`)
  if (!/\p{Script=Han}/u.test(row.tagline)) warn(`${row.id} tagline 沒有中文字`)
  if ([row.name, row.tagline, row.description, row.developer].some((v) => v.includes('??'))) {
    warn(`${row.id} 文字含連續「??」`)
  }
}
if (paddedRows > 0) warn(`欄位前後有空白：${paddedRows} 筆`)
if (nonIsoDates > 0) warn(`日期非 ISO 格式：${nonIsoDates} 筆`)

const count = (match: (row: Row) => boolean) => rows.filter(match).length
const has = (row: Row, tag: string) => splitTags(row.tags).includes(tag)
const tierSummary = Object.keys(meta.tiers).map((t) => `${t} ${count((r) => r.tier === t)}`)

console.log('\n--- 摘要 ---')
console.log(`總筆數：${dataRows.length}`)
console.log(`ERROR：${errorCount}`)
console.log(`WARN：${warnCount}`)
console.log(`tier：${tierSummary.join(' / ')}`)
console.log(
  `內容類別：一般 ${count((r) => !has(r, 'meme') && !has(r, 'adult'))} / meme ${count((r) => has(r, 'meme'))} / adult ${count((r) => has(r, 'adult'))}`,
)
process.exitCode = errorCount > 0 ? 1 : 0
