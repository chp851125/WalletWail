import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf-8')
const vars = new Map(
  [...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map((m) => [m[1], m[2]]),
)

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function color(name: string): string {
  const value = name.startsWith('#') ? name : vars.get(name)
  if (!value) throw new Error(`theme.css 缺少變數 --${name}`)
  return value
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(color(a)), luminance(color(b))].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const NORMAL = 4.5
const LARGE = 3

const PAIRS: [label: string, fg: string, bg: string, min: number][] = [
  ['文字／背景', 'text', 'bg', NORMAL],
  ['文字／面板', 'text', 'panel', NORMAL],
  ['文字／深面板', 'text', 'panel-deep', NORMAL],
  ['次要文字／背景', 'text-muted', 'bg', NORMAL],
  ['次要文字／面板', 'text-muted', 'panel', NORMAL],
  ['強調色／背景', 'accent', 'bg', NORMAL],
  ['強調色／面板', 'accent', 'panel', NORMAL],
  ['強調上的文字／強調色', 'on-accent', 'accent', NORMAL],
  // 確認鈕是一般大小的文字，不適用徽章門檻
  ['危險色上的白字', '#ffffff', 'danger-solid', NORMAL],
  ['史低金／深面板（徽章）', 'low-gold', 'panel-deep', LARGE],
]

let failures = 0
for (const [label, fg, bg, min] of PAIRS) {
  const value = ratio(fg, bg)
  const ok = value >= min
  if (!ok) failures++
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}：${value.toFixed(2)}（需 ≥ ${min.toFixed(1)}）`)
}

if (failures > 0) {
  console.error(`check:contrast 失敗：${failures} 組未達標`)
  process.exit(1)
}
console.log('check:contrast OK')
