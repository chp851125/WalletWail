import { readFileSync } from 'node:fs'
import { PROPS, propShapes } from '../src/cover/art/index.ts'
import { BACKDROPS } from '../src/cover/backdrops.ts'
import { backPaint, IDENTITY, itemPaint } from '../src/cover/draw.ts'
import { EPICS } from '../src/cover/epic/index.ts'
import { LAYOUTS } from '../src/cover/layouts.ts'
import { newGrid, rasterize } from '../src/cover/raster.ts'
import { buildScene, clearCoverCache, parseMotif, renderCoverSvg, sceneName } from '../src/cover/render.ts'
import { toCoverSpec } from '../src/cover/spec.ts'
import { STYLES } from '../src/cover/styles/index.ts'
import type { CoverSpec } from '../src/cover/types.ts'
import { esc } from '../src/cover/util.ts'
import { toGame } from '../src/data/normalize.ts'
import { decodeBytes, parseTable } from '../src/data/table.ts'
import type { CoverStyle, Meta } from '../src/data/types.ts'

const readData = (file: string) => readFileSync(new URL(`../public/data/${file}`, import.meta.url))
const meta = JSON.parse(readData('meta.json').toString('utf-8').replace(/^\uFEFF/, '')) as Meta
const games = parseTable(decodeBytes(new Uint8Array(readData('games.tsv')).buffer))
  .slice(1)
  .map((row) => toGame(row, meta))
const specs = games.map(toCoverSpec)
const styles = Object.keys(STYLES) as CoverStyle[]
const scenes = specs.map((s) => sceneName(s.motif)).filter((x) => x !== null)
const drawn = specs.filter((s) => !sceneName(s.motif))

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
  return stack.length === 0 && !/[<>]/.test(svg.replace(tags, ''))
}
function idsOk(svg: string, id: string): boolean {
  const defined = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  const used = [...svg.matchAll(/(?:url\(|href=")#([^)"]+)[)"]/g)].map((m) => m[1])
  return new Set(defined).size === defined.length &&
    defined.every((x) => x.startsWith(`cv-${id}-`)) && used.every((x) => defined.includes(x))
}
const clean = (svg: string) => svg.startsWith('<svg') && svg.endsWith('</svg>') && balanced(svg) &&
  !/NaN|undefined|Infinity|<filter|<image|filter=/.test(svg) && svg.includes('viewBox="0 0 320 180"')

console.log(`封面檢查（${games.length} 款）`)
const started = performance.now()
const covers = specs.map((spec) => ({ spec, svg: renderCoverSvg(spec, { showTitle: false }) }))
const elapsed = performance.now() - started
none(drawn.filter((s) => !parseMotif(s.motif)).map((s) => s.id), 'motif 的背景、構圖、物件都存在')
assert(new Set(scenes).size === scenes.length && Object.keys(EPICS).every((x) => scenes.includes(x)) && games.every((g) => (g.tier === 'A') === (g.style === 'epic')),
  `${scenes.length} 款 3A 各有專屬場景，沒有共用或閒置`)
assert(styles.length + 1 === Object.keys(meta.coverStyles).length && styles.every((s) => Object.hasOwn(meta.coverStyles, s)),
  `meta.coverStyles 與程式的 ${styles.length} 種畫風一致`)
none(covers.filter((o) => !clean(o.svg)).map((o) => o.spec.id), 'SVG 完整、標籤平衡、無濾鏡與圖片')
none(covers.filter((o) => !idsOk(o.svg, o.spec.id)).map((o) => o.spec.id), 'id 帶遊戲前綴、不重複且引用存在')
none(covers.filter((o) => o.svg.includes('<text')).map((o) => o.spec.id), '預設不含文字')
const LIMIT = 90 * 1024
none(covers.filter((o) => Buffer.byteLength(o.svg) > LIMIT).map((o) => `${o.spec.id}:${Buffer.byteLength(o.svg)}`), '單張不超過 90 KB')

const base: CoverSpec = { ...specs[0], name: `<b>&"'x</b>` }
const titled = renderCoverSvg({ ...base, id: 'evil' }, { showTitle: true })
assert(esc(`<&>"'`) === '&lt;&amp;&gt;&quot;&#39;' && titled.includes('<text') && !titled.includes('<b>') && balanced(titled), '標題可開啟且特殊字元已轉義')
assert(clean(renderCoverSvg({ ...base, id: 'unknown', motif: 'nope' }, { showTitle: false })), '未知 motif 有備用畫面')
const combos = [
  ...styles.flatMap((style) => Object.keys(BACKDROPS).map((b) => ({ style, motif: `${b}/solo/cat+key` }))),
  ...styles.flatMap((style) => Object.keys(LAYOUTS).map((l) => ({ style, motif: `floor/${l}/robot+star+book` }))),
  ...Object.keys(PROPS).map((p) => ({ style: 'pixel' as const, motif: `plain/solo/${p}` })),
].map((c, i) => ({ ...base, ...c, id: `c${i}` }))
none(combos.filter((s) => { const svg = renderCoverSvg(s, { showTitle: false }); return !clean(svg) || !idsOk(svg, s.id) }).map((s) => `${s.style} ${s.motif}`),
  `${combos.length} 種畫風 × 背景 / 構圖 / 物件組合都畫得出來`)
clearCoverCache()
none(covers.filter((o) => renderCoverSvg(o.spec, { showTitle: false }) !== o.svg).map((o) => o.spec.id), '清快取後重繪結果相同')

// 把畫面縮成 32×18 色塊逐格比較，確認看起來真的不同，而不只是字串不同
const CELL = 10
const thumbs = drawn.map((spec) => {
  const s = buildScene(spec)
  const grid = newGrid(32, 18, s.p.bg)
  const back = backPaint(s)
  s.back.forEach((x) => rasterize(grid, CELL, x, IDENTITY, back(x.role)))
  for (const it of s.items) {
    const paint = itemPaint(s, it)
    propShapes(it.id).forEach((x) => rasterize(grid, CELL, x, it.m, paint(x.role)))
  }
  return grid.flat().map((c) => { const v = parseInt(c!.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255] })
})
let closest = { d: Infinity, pair: '' }
const alike: string[] = []
for (let i = 0; i < drawn.length; i++) {
  for (let j = i + 1; j < drawn.length; j++) {
    let sum = 0
    for (let k = 0; k < thumbs[i].length; k++) {
      const [a, b] = [thumbs[i][k], thumbs[j][k]]
      sum += Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])
    }
    const d = sum / (thumbs[i].length * 3)
    const pair = `${drawn[i].id}/${drawn[j].id}`
    if (d < closest.d) closest = { d, pair }
    if (d < 10 && drawn[i].style === drawn[j].style) alike.push(pair)
  }
}
none(alike, `同畫風中沒有看起來相近的兩張（全部最接近：${closest.pair} 平均色差 ${closest.d.toFixed(1)}）`)
assert(new Set(specs.map((s) => s.motif)).size === specs.length, `畫面內容 ${new Set(specs.map((s) => s.motif)).size} 種`)
const byStyle = styles.map((s) => [s, specs.filter((x) => x.style === s).length] as const)
assert(byStyle.every(([, n]) => n > 0 && n <= 34), `每種畫風都有用到且不超過 34 款（${byStyle.map(([s, n]) => `${s} ${n}`).join('、')}）`)
const sequels = games.filter((g) => g.prevId)
none(sequels.filter((g) => { const prev = games.find((x) => x.id === g.prevId)!; return prev.style !== g.style && prev.style !== 'epic' && g.style !== 'epic' }).map((g) => g.id), `${sequels.length} 組系列作畫風一致`)

const sizes = covers.map((o) => Buffer.byteLength(o.svg)).sort((a, b) => a - b)
console.log(`\n大小：中位數 ${sizes[sizes.length >> 1]}、最大 ${sizes[sizes.length - 1]} bytes；渲染 ${games.length} 款 ${elapsed.toFixed(0)} ms`)
console.log(`\n通過 ${passed}，失敗 ${failures}`)
if (failures > 0) process.exit(1)
