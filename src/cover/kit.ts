import type { DrawCtx } from './types.ts'
import { circle, darken, ellipse, lighten, mix, polygon, rect, ridge, sky, times } from './util.ts'

export type Body = 'sun' | 'moon' | 'twin' | 'none'
export const BODIES: Body[] = ['sun', 'moon', 'twin', 'none']

export const skyBg = (c: DrawCtx, top: string, bottom: string) =>
  c.detail >= 1 ? sky(`${c.uid}-sky`, top, bottom) : ''

export function celestial(c: DrawCtx, kind: Body, x: number, y: number, r: number): string {
  if (kind === 'none') return ''
  const col = kind === 'sun' ? lighten(c.p.accent, 0.2) : lighten(c.p.accent, 0.6)
  let s = c.detail >= 2 ? circle(x, y, r * 1.7, col, 'opacity=".13"') : ''
  s += circle(x, y, r, col)
  if (kind === 'twin') s += circle(x + r * c.r(1.8, 2.6), y + r * c.r(0.3, 1), r * c.r(0.4, 0.7), c.p2.a)
  if (kind !== 'sun' && c.detail >= 3) s += circle(x - r * 0.3, y - r * 0.2, r * 0.22, mix(col, c.p.bg, 0.3))
  return s
}

export function clouds(c: DrawCtx, count: number, y0: number, y1: number, color: string, op = 0.45): string {
  if (c.detail < 2) return ''
  return times(count, () => {
    const x = c.r(10, 310)
    const y = c.r(y0, y1)
    const s = c.r(0.7, 1.7)
    return ellipse(x, y, 22 * s, 5 * s, color, `opacity="${op}"`) +
      ellipse(x + 9 * s, y - 4 * s, 12 * s, 5 * s, color, `opacity="${op}"`)
  })
}

// 由遠到近、逐層變深的稜線
export function farRidges(c: DrawCtx, count: number, base: number, amp: number, from: string, to: string): string {
  const total = c.detail === 0 ? 0 : Math.min(count, c.detail)
  return times(total, (i) =>
    ridge(c.rnd, base - (total - 1 - i) * c.r(7, 14), amp * c.r(0.7, 1.3), c.ri(5, 9),
      mix(from, to, total === 1 ? 0.5 : i / (total - 1))))
}

export const pine = (x: number, base: number, h: number, fill: string, layers: number) =>
  times(layers, (i) => {
    const top = base - h + (i * h * 0.5) / layers
    const half = h * (0.12 + (0.16 * (i + 1)) / layers)
    const bottom = Math.min(top + (h * 0.75) / Math.max(layers - 0.5, 1), base)
    return polygon([[x - half, bottom], [x, top], [x + half, bottom]], fill)
  })

export const roundTree = (x: number, base: number, h: number, crown: string, trunk: string) =>
  rect(x - h * 0.05, base - h * 0.45, h * 0.1, h * 0.45, trunk) +
  circle(x, base - h * 0.65, h * 0.32, crown) + circle(x - h * 0.16, base - h * 0.5, h * 0.2, crown) +
  circle(x + h * 0.16, base - h * 0.5, h * 0.2, crown)

export function windowGrid(
  c: DrawCtx, x: number, y: number, w: number, h: number, cols: number, rows: number, lit: number, color: string,
): string {
  const gw = w / cols
  const gh = h / rows
  return times(cols * rows, (i) => {
    const on = c.chance(lit)
    return rect(x + (i % cols) * gw + gw * 0.2, y + Math.floor(i / cols) * gh + gh * 0.2, gw * 0.55, gh * 0.5,
      on ? color : darken(c.p.bg, 0.4), on ? '' : 'opacity=".6"')
  })
}

export function waveBand(y: number, amp: number, wl: number, fill: string): string {
  let d = `M-10 190V${y}`
  for (let x = -10; x <= 330; x += wl) {
    d += `q${wl / 4} ${-amp} ${wl / 2} 0t${wl / 2} 0`
  }
  return `<path d="${d}V190z" fill="${fill}"/>`
}

export const sigBucket = (v: number, step: number) => Math.round(v / step) * step

// 每種構圖共用的場景參數，並記錄離散選擇
export function common(c: DrawCtx, bodies: Body[] = BODIES, useFar = true) {
  const kind = c.choice(bodies)
  const cloudCount = c.ri(0, 4)
  const far = c.ri(1, 4)
  c.sig('scene', c.variant)
  c.sig('body', kind)
  c.sig('clouds', cloudCount)
  if (useFar) c.sig('far', far)
  return { kind, cloudCount, far }
}
