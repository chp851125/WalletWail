import { readFileSync } from 'node:fs'
import { toGame } from '../src/data/normalize.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { Meta } from '../src/data/types.ts'

const readData = (file: string) => readFileSync(new URL(`../public/data/${file}`, import.meta.url))
const meta = JSON.parse(readData('meta.json').toString('utf-8').replace(/^\uFEFF/, '')) as Meta
const games = parseTable(decodeBytes(new Uint8Array(readData('games.tsv')).buffer)).slice(1).map((row) => toGame(row, meta))

let failures = 0
const none = (bad: string[], label: string) => {
  console.log(`  [${bad.length ? 'FAIL' : 'PASS'}] ${label}${bad.length ? `：${bad.slice(0, 8).join('、')}（共 ${bad.length}）` : ''}`)
  if (bad.length) failures++
}
const han = (s: string) => s.replace(/[^\p{Script=Han}A-Za-z0-9]/gu, '')
function groups(keyOf: (g: (typeof games)[number]) => string[]): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>()
  for (const g of games) for (const k of keyOf(g)) map.set(k, (map.get(k) ?? new Set()).add(g.id))
  return map
}
const grams = (s: string, n: number) => Array.from({ length: Math.max(0, s.length - n + 1) }, (_, i) => s.slice(i, i + n))
const over = (map: Map<string, Set<string>>, max: number) =>
  [...map].filter(([, ids]) => ids.size > max).map(([k, ids]) => `「${k}」${[...ids].slice(0, 4).join('/')}`)
const series = (g: (typeof games)[number]) => g.prevId || g.id

console.log(`文案檢查（${games.length} 款）`)
none(over(groups((g) => [g.tagline]), 1), '標語不重複')
none(over(groups((g) => [han(g.description).slice(0, 5)]), 2), '介紹開頭五字最多兩款相同')
none(over(groups((g) => grams(han(g.description), 10)), 2), '介紹沒有三款以上共用的十字句子')
none(over(groups((g) => grams(han(g.tagline), 6)), 2), '標語沒有三款以上共用的六字片語')
none(over(new Map([...groups((g) => grams(han(g.name.split(/[：:]/)[0]), 3))].map(([k, ids]) =>
  [k, new Set([...ids].map((id) => series(games.find((g) => g.id === id)!)))])), 3), '名稱沒有四個以上系列共用的三字詞')
const CLICHES = ['你將扮演', '踏上尋找', '每個選擇都', '逐步揭開', '尚未被發現', '真正的試煉', '隨著故事推進', '屬於自己的']
none(games.flatMap((g) => CLICHES.filter((c) => (g.tagline + g.description).includes(c)).map((c) => `${g.id}「${c}」`)), '沒有套版句')
if (failures > 0) process.exit(1)
