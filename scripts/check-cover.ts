import { readFileSync } from 'node:fs'
import { fallbackMotif } from '../src/cover/motifs/fallback.ts'
import { MOTIFS } from '../src/cover/motifs/index.ts'
import { clearCoverCache, renderCoverSvg, variantOf, VARIANTS } from '../src/cover/render.ts'
import { toCoverSpec } from '../src/cover/spec.ts'
import { esc } from '../src/cover/util.ts'
import { toGame } from '../src/data/normalize.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { Meta, Tier } from '../src/data/types.ts'
import { mulberry32 } from '../src/engine/rng.ts'

const readData = (file: string) => readFileSync(new URL(`../public/data/${file}`, import.meta.url))
const meta = JSON.parse(readData('meta.json').toString('utf-8').replace(/^﻿/, '')) as Meta
const games = parseTable(decodeBytes(new Uint8Array(readData('games.tsv')).buffer))
  .slice(1)
  .map((row) => toGame(row, meta))
const gamesById = new Map(games.map((g) => [g.id, g]))
const specs = games.map((g) => toCoverSpec(g, gamesById))

let passed = 0
let failures = 0
function assert(ok: boolean, label: string) {
  console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${label}`)
  if (ok) passed++
  else failures++
}
const none = (bad: string[], label: string) =>
  assert(bad.length === 0, bad.length ? `${label}：${bad.slice(0, 5).join('、')}（共 ${bad.length}）` : label)

function balanced(svg: string): boolean {
  const stack: string[] = []
  const tags = /<(\/?)([A-Za-z][\w-]*)(?:\s+[\w:-]+="[^"<>]*")*\s*(\/?)>/g
  for (const [, closing, name, selfClosing] of svg.matchAll(tags)) {
    if (closing) {
      if (stack.pop() !== name) return false
    } else if (!selfClosing) stack.push(name)
  }
  // 剝掉合法標籤後不應再有尖括號
  return stack.length === 0 && !/[<>]/.test(svg.replace(tags, ''))
}

const started = performance.now()
const outputs = specs.flatMap((spec) =>
  [true, false].map((showTitle) => ({ spec, showTitle, svg: renderCoverSvg(spec, { showTitle }) })))
const elapsed = performance.now() - started
const label = (o: (typeof outputs)[number]) => `${o.spec.id}:${o.showTitle}`
const failing = (ok: (o: (typeof outputs)[number]) => boolean) =>
  outputs.filter((o) => !ok(o)).map(label)

console.log(`封面檢查（${games.length} 款，${outputs.length} 張）`)
assert(games.length === 300, '資料為 300 款')
none(failing((o) => o.svg.startsWith('<svg') && o.svg.endsWith('</svg>')), '以 <svg 開頭、</svg> 結尾')
none(failing((o) => !/NaN|undefined|Infinity/.test(o.svg)), '不含 NaN、undefined、Infinity')
none(failing((o) => balanced(o.svg)), '開關標籤平衡')
assert(!balanced('<svg><g></svg></g>') && !balanced('<svg><g></svg>'), '平衡檢查可抓出錯誤')
none(failing((o) => /viewBox="0 0 320 180"/.test(o.svg) && !/<filter|<image|filter=/.test(o.svg)), '固定畫布、無濾鏡與圖片')
none(failing((o) => o.svg.includes('<text') === o.showTitle), '標題只在 showTitle 時出現')
none(failing((o) => {
  const defined = [...o.svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  const used = [...o.svg.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1])
  return new Set(defined).size === defined.length &&
    defined.every((id) => id.startsWith(`cv-${o.spec.id}-`)) && used.every((id) => defined.includes(id))
}), '漸層 id 帶遊戲前綴、不重複且引用存在')

const motifIds = Object.keys(meta.motifs)
assert(motifIds.length === 19 && Object.keys(MOTIFS).length === 19 &&
  motifIds.every((m) => Object.hasOwn(MOTIFS, m) && MOTIFS[m] !== fallbackMotif),
  `MOTIFS 包含 meta.motifs 全部 ${motifIds.length} 種`)
none(specs.filter((s) => !Object.hasOwn(MOTIFS, s.motif)).map((s) => `${s.id}:${s.motif}`),
  `${specs.length} 款都沒有使用 fallback`)
const unknown = renderCoverSvg({ ...specs[0], id: 'unknown', motif: 'unknown' }, { showTitle: false })
assert(balanced(unknown) && !unknown.includes('<text') && !/NaN|undefined|Infinity/.test(unknown),
  '未知 motif 由 fallback 繪製且不含文字')

const evil = { ...specs[0], id: 'evil', seriesSeed: 'evil', name: `<b>&"'x</b>` }
const evilSvg = renderCoverSvg(evil, { showTitle: true })
assert(esc(`<&>"'`) === '&lt;&amp;&gt;&quot;&#39;', 'esc 轉義五種字元')
assert(!evilSvg.includes('<b>') && evilSvg.includes('&lt;b&gt;') && evilSvg.includes('&amp;') && balanced(evilSvg),
  '名稱中的特殊字元已轉義')

clearCoverCache()
none(failing((o) => renderCoverSvg(o.spec, { showTitle: o.showTitle }) === o.svg), '清快取後重繪結果相同')

const LIMIT: Record<Tier, number> = { E: 3, D: 5, C: 8, B: 11, A: 16 }
none(failing((o) => Buffer.byteLength(o.svg) <= LIMIT[o.spec.tier] * 1024), '大小未超過各 tier 上限')
// 資料中不一定有每種 motif × tier 組合，另用合成資料壓上限
const synthetic = Object.keys(MOTIFS).flatMap((motif) =>
  (Object.keys(LIMIT) as Tier[]).flatMap((tier) =>
    Array.from({ length: 24 }, (_, i) => ({
      ...specs[0], id: `s-${motif}-${tier}-${i}`, seriesSeed: `s-${i}`, motif, tier,
      style: i % 2 ? 'janky' as const : 'normal' as const,
      name: '超級無敵長的遊戲名稱：終極豪華完全版',
    }))))
const synthOut = synthetic.map((spec) => ({ spec, svg: renderCoverSvg(spec, { showTitle: true }) }))
none(synthOut.filter((o) => Buffer.byteLength(o.svg) > LIMIT[o.spec.tier] * 1024 ||
  !balanced(o.svg) || /NaN|undefined|Infinity/.test(o.svg)).map((o) => o.spec.id),
  `合成資料 ${synthOut.length} 張（${Object.keys(MOTIFS).length} motif × 5 tier）大小與格式合格`)

for (const showTitle of [true, false]) {
  const list = outputs.filter((o) => o.showTitle === showTitle)
  // 比對時拿掉名稱與 id，確保畫面本身就不同
  const body = list.map((o) => o.svg.replace(/aria-label="[^"]*"/, '').replaceAll(`cv-${o.spec.id}-`, ''))
  assert(new Set(body).size === list.length, `showTitle=${showTitle} 的 ${list.length} 張互不相同`)
}

for (const motif of motifIds) {
  const used = specs.filter((s) => s.motif === motif)
  const variants = new Set(used.map(variantOf))
  assert(variants.size >= VARIANTS, `${motif}：${used.length} 款用到 ${variants.size} 種 variant`)
  const base = { ...specs[0], motif, tier: 'A' as const, id: `v-${motif}` }
  // 固定亂數、只換 variant，確認差異來自 variant 本身
  const shapes = new Set(Array.from({ length: VARIANTS }, (_, variant) => MOTIFS[motif]({
    rnd: mulberry32(1), fine: mulberry32(2), p: base.palette, detail: 4, variant,
    jank: false, uid: 'v', w: 320, h: 180,
  })))
  assert(shapes.size === VARIANTS, `${motif}：三種 variant 的畫面不同`)
  const sizes = (['E', 'D', 'C', 'B', 'A'] as const).map((tier) =>
    renderCoverSvg({ ...base, id: `d-${motif}-${tier}`, tier }, { showTitle: false }).length)
  assert(sizes.every((s, i) => i === 0 || s > sizes[i - 1]), `${motif}：元素隨 tier 遞增（${sizes.join(' < ')}）`)
}

const pair = games
  .filter((g) => g.entryType === 'sequel')
  .map((g) => [g, gamesById.get(g.prevId)] as const)
  .find(([g, prev]) => prev && prev.motif === g.motif)
if (pair) {
  const [a, b] = pair.map((g) => toCoverSpec(g!, gamesById))
  assert(a.seriesSeed === b.seriesSeed && variantOf(a) === variantOf(b) && a.motif === b.motif &&
    renderCoverSvg(a, { showTitle: false }) !== renderCoverSvg(b, { showTitle: false }),
    `系列 ${a.id} / ${b.id}：motif 與構圖種子相同、封面不同`)
} else assert(false, '找到同 motif 的續作與前作')

console.log('\n各 tier 字串大小（bytes，含標題與不含標題合計平均 / 最大 / 上限）')
for (const tier of ['A', 'B', 'C', 'D', 'E'] as const) {
  const sizes = outputs.filter((o) => o.spec.tier === tier).map((o) => Buffer.byteLength(o.svg))
  const avg = Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length)
  console.log(`  ${tier}：${avg} / ${Math.max(...sizes)} / ${LIMIT[tier] * 1024}（${sizes.length / 2} 款）`)
}
console.log('\n各 motif 遊戲數與 variant 分佈（0 / 1 / 2）')
for (const motif of motifIds) {
  const list = specs.filter((s) => s.motif === motif).map(variantOf)
  const counts = Array.from({ length: VARIANTS }, (_, v) => list.filter((x) => x === v).length)
  console.log(`  ${motif}：${list.length} 款（${counts.join(' / ')}）`)
}
clearCoverCache()
const timed = performance.now()
for (const spec of specs) renderCoverSvg(spec, { showTitle: false })
console.log(`\n渲染 ${games.length} 款：${(performance.now() - timed).toFixed(1)} ms（首輪 × 2：${elapsed.toFixed(1)} ms）`)
console.log(`\n通過 ${passed}，失敗 ${failures}`)
if (failures > 0) process.exit(1)
