import type { Palette } from './types.ts'
import { darken, esc, jitter, lighten, n } from './util.ts'

export type TitleStyle =
  | 'gothic' | 'wild' | 'elegant' | 'serif' | 'mono' | 'impact' | 'block' | 'round' | 'sans'

const RULES: [TitleStyle, string[]][] = [
  ['gothic', ['horror']],
  ['wild', ['meme']],
  ['elegant', ['adult', 'visual_novel', 'romance']],
  ['serif', ['fantasy', 'rpg', 'story_rich']],
  ['mono', ['scifi', 'shooter']],
  ['impact', ['action', 'fighting', 'racing', 'sports']],
  ['block', ['pixel']],
  ['round', ['casual', 'party', 'simulation', 'building', 'management']],
]

export const pickTitleStyle = (tags: string[]): TitleStyle =>
  RULES.find(([, keys]) => keys.some((k) => tags.includes(k)))?.[0] ?? 'sans'

interface Look {
  family: string
  weight: number
  italic?: boolean
  spacing: number
  skew?: number
  stroke: number
  shadow: [number, number]
  light: number // accent 往白色混的比例
}

const LOOKS: Record<TitleStyle, Look> = {
  gothic: { family: 'serif', weight: 900, spacing: 3, stroke: 5, shadow: [0, 4], light: 0.15 },
  wild: { family: 'cursive', weight: 900, spacing: 1, stroke: 7, shadow: [4, 4], light: 0.3 },
  elegant: { family: 'serif', weight: 400, italic: true, spacing: 2, stroke: 3.5, shadow: [1, 2], light: 0.65 },
  serif: { family: 'serif', weight: 700, spacing: 1, stroke: 4, shadow: [2, 2], light: 0.45 },
  mono: { family: 'monospace', weight: 700, spacing: 3, stroke: 4, shadow: [3, 0], light: 0.4 },
  impact: { family: 'sans-serif', weight: 900, italic: true, spacing: 0, skew: -8, stroke: 5, shadow: [4, 3], light: 0.25 },
  block: { family: 'monospace', weight: 900, spacing: 2, stroke: 6, shadow: [4, 4], light: 0.2 },
  round: { family: 'cursive', weight: 700, spacing: 1, stroke: 5, shadow: [0, 3], light: 0.55 },
  sans: { family: 'sans-serif', weight: 700, spacing: 1, stroke: 4, shadow: [2, 2], light: 0.5 },
}

const charWidth = (c: string) => (c.charCodeAt(0) < 0x2e80 ? 0.55 : 1)
const textWeight = (s: string) => [...s].reduce((sum, c) => sum + charWidth(c), 0)

export function splitTitle(name: string): string[] {
  if (textWeight(name) <= 10) return [name]
  const chars = [...name]
  const middle = textWeight(name) / 2
  const offset = (i: number) => Math.abs(textWeight(chars.slice(0, i).join('')) - middle)
  const breaks = chars
    .map((c, i) => (/[：: ·・]/.test(c) ? i + 1 : 0))
    // 斷點太偏會讓某一行過長
    .filter((i) => i > 0 && i < chars.length && offset(i) <= middle * 0.6)
    .sort((a, b) => offset(a) - offset(b))
  const at = breaks[0] ?? Math.ceil(chars.length / 2)
  return [chars.slice(0, at).join('').trim(), chars.slice(at).join('').trim()]
}

export function drawTitle(name: string, style: TitleStyle, c: { fine: () => number; p: Palette }): string {
  const look = LOOKS[style]
  const lines = splitTitle(name)
  const size = lines.length === 1 ? 30 : 23
  const wild = style === 'wild'
  const maxWidth = wild || look.skew ? 250 : 280
  const x = 160 + (wild ? jitter(c.fine, 16) : 0)
  const baselines = lines.length === 1 ? [162] : [140, 166]
  const middle = lines.length === 1 ? 152 : 146
  const transform = wild
    ? ` transform="rotate(${n(jitter(c.fine, 6))} ${n(x)} ${middle})"`
    : look.skew
      ? ` transform="translate(160 ${middle}) skewX(${look.skew}) translate(-160 ${-middle})"`
      : ''
  const fill = lighten(c.p.accent, look.light)
  const edge = darken(c.p.bg, 0.75)
  const body = lines.map((text, i) => {
    const natural = textWeight(text) * size + [...text].length * look.spacing
    const width = Math.min(natural, maxWidth)
    const draw = (dx: number, dy: number, paint: string) =>
      `<text x="${n(x + dx)}" y="${n(baselines[i] + dy)}" textLength="${n(width)}" lengthAdjust="spacingAndGlyphs" ${paint}>${esc(text)}</text>`
    return (
      draw(look.shadow[0], look.shadow[1], 'fill="#000" opacity=".55"') +
      draw(0, 0, `fill="${fill}" stroke="${edge}" stroke-width="${look.stroke}" stroke-linejoin="round" paint-order="stroke"`)
    )
  })
  return `<g font-family="${look.family}" font-size="${size}" font-weight="${look.weight}" font-style="${look.italic ? 'italic' : 'normal'}" letter-spacing="${look.spacing}" text-anchor="middle"${transform}>${body.join('')}</g>`
}
