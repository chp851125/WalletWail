import { propShapes } from './art/index.ts'
import type { Item } from './layouts.ts'
import { flatten, type Mat, type Shape } from './shapes.ts'
import type { Scene } from './types.ts'
import { mix, n } from './util.ts'

export type Paint = (role: string) => string
export type Emit = (shape: Shape, color: string) => string

export const IDENTITY: Mat = [1, 0, 0, 1, 0, 0]

export function backPaint(s: Scene): Paint {
  const { bg, mid, accent } = s.p
  const map: Record<string, string> = {
    0: bg, 1: mix(bg, mid, 0.3), 2: mix(bg, mid, 0.62), 3: mid, 4: mix(bg, s.paper, 0.38),
    5: mix(bg, s.ink, 0.42), 6: mix(bg, accent, 0.4), a: accent, b: s.second, c: s.high, w: s.paper, k: s.ink,
  }
  return (role) => map[role] ?? bg
}

export function itemPaint(s: Scene, item: Item): Paint {
  const swap = item.tone % 2 === 1
  const main = swap ? s.second : s.p.accent
  const map: Record<string, string> = {
    0: s.p.bg, a: main, b: swap ? s.p.accent : s.second, c: s.high,
    d: mix(main, s.ink, 0.38), l: mix(main, s.paper, 0.55), w: s.paper, k: s.ink,
  }
  return (role) => map[role] ?? main
}

export const fillEmit: Emit = ({ d, w }, color) => w > 0
  ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(w)}"/>`
  : `<path d="${d}" fill="${color}"/>`

// 只輸出幾何，顏色由外層群組決定
export const bareEmit: Emit = ({ d, w }) => w > 0 ? `<path d="${d}" fill="none" stroke-width="${n(w)}"/>` : `<path d="${d}" stroke="none"/>`

export const shapesSvg = (shapes: Shape[], paint: Paint, emit: Emit = fillEmit) =>
  shapes.map((x) => emit(x, paint(x.role))).join('')

const num = (x: number) => String(Math.round(x * 1000) / 1000)
export const wrap = (m: Mat, inner: string, extra = '') =>
  `<g transform="matrix(${m.map(num).join(' ')})"${extra ? ` ${extra}` : ''}>${inner}</g>`

export const scaleOf = (item: Item) => Math.hypot(item.m[0], item.m[1])

export const itemSvg = (item: Item, paint: Paint, emit: Emit = fillEmit, extra = '') =>
  wrap(item.m, shapesSvg(propShapes(item.id), paint, emit), extra)

// 整個物件的單色輪廓
export const silhouette = (item: Item, color: string, extra = '', dx = 0, dy = 0) => {
  const m: Mat = [...item.m]
  m[4] += dx
  m[5] += dy
  return wrap(m, shapesSvg(propShapes(item.id), () => color, bareEmit), `fill="${color}" stroke="${color}" ${extra}`)
}

// 折線化並抖動，模擬手繪
export function wobble(shape: Shape, m: Mat, rnd: () => number, amount: number): string {
  return flatten(shape.d, m, 3).map((pts) => pts.map(([x, y], i) => {
    const last = i === pts.length - 1 && shape.w === 0
    const [jx, jy] = last ? [0, 0] : [(rnd() - 0.5) * amount, (rnd() - 0.5) * amount]
    return `${i ? 'L' : 'M'}${n(x + jx)} ${n(y + jy)}`
  }).join('')).join('')
}
