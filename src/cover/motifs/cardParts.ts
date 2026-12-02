import type { DrawCtx } from '../types.ts'
import { circle, darken, lighten, line, mix, n, path, polygon, rect, times } from '../util.ts'

export type Felt = 'check' | 'rings' | 'diamond'
export interface CardOpts {
  count: number; mixed: boolean; first: number; fan: number; radius: number
  stacks: number; cw: number; felt: Felt; halo: boolean
}

export function suit(kind: number, x: number, y: number, s: number, fill: string): string {
  if (kind === 1) return polygon([[x, y - s], [x + s * 0.75, y], [x, y + s], [x - s * 0.75, y]], fill)
  const stem = `M${n(x)} ${n(y)}L${n(x + s * 0.45)} ${n(y + s)}H${n(x - s * 0.45)}z`
  if (kind === 2) {
    return circle(x, y - s * 0.5, s * 0.46, fill) + circle(x - s * 0.5, y + s * 0.2, s * 0.46, fill) +
      circle(x + s * 0.5, y + s * 0.2, s * 0.46, fill) + path(stem, fill)
  }
  const f = kind === 3 ? -1 : 1
  const heart = `M${n(x)} ${n(y + s * f)}C${n(x - s * 1.5)} ${n(y)} ${n(x - s * 0.8)} ${n(y - s * 1.2 * f)} ${n(x)} ${n(y - s * 0.4 * f)}C${n(x + s * 0.8)} ${n(y - s * 1.2 * f)} ${n(x + s * 1.5)} ${n(y)} ${n(x)} ${n(y + s * f)}z`
  return path(kind === 3 ? heart + stem : heart, fill)
}

// 局部座標：左上角在 (0,0)
export function face(c: DrawCtx, w: number, kind: number): string {
  const h = w * 1.45
  const ink = kind < 2 ? darken(c.p.accent, 0.35) : darken(c.p.bg, 0.45)
  let art = rect(0, 0, w, h, lighten(c.p.accent, 0.84), `rx="${n(w * 0.1)}" stroke="${c.p.accent}" stroke-width="1.6"`)
  if (c.detail >= 1) art += suit(kind, w / 2, h / 2, w * 0.24, ink)
  if (c.detail >= 2) art += suit(kind, w * 0.17, w * 0.2, w * 0.09, ink)
  if (c.detail >= 3) art += suit(kind, w * 0.83, h - w * 0.2, w * 0.09, ink)
  if (c.detail >= 4) art += rect(3, 3, w - 6, h - 6, 'none', `rx="3" stroke="${c.p.accent}" stroke-width=".7" stroke-opacity=".6"`)
  return art
}

export const backDefs = (c: DrawCtx) =>
  c.detail >= 1 ? `<defs><pattern id="${c.uid}-bk" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c.p.bg}"/><path d="M4 0L8 4L4 8L0 4z" fill="${c.p.mid}"/></pattern></defs>` : ''

export function back(c: DrawCtx, w: number): string {
  const h = w * 1.45
  let art = rect(0, 0, w, h, c.detail >= 1 ? `url(#${c.uid}-bk)` : c.p.bg, `rx="4" stroke="${lighten(c.p.accent, 0.6)}" stroke-width="2"`)
  if (c.detail >= 3) art += rect(3, 3, w - 6, h - 6, 'none', `stroke="${c.p.accent}" stroke-width=".9"`)
  return art
}

export function chip(c: DrawCtx, x: number, y: number, r: number, fill: string): string {
  return circle(x, y, r, fill) +
    circle(x, y, r * 0.78, 'none', `stroke="#fff" stroke-width="${n(r * 0.28)}" stroke-dasharray="${n(r * 0.5)} ${n(r * 0.5)}"`) +
    (c.detail >= 3 ? circle(x, y, r * 0.42, darken(fill, 0.25)) : '')
}

export const chipStack = (c: DrawCtx, x: number, y: number, r: number, count: number, fill: string) =>
  times(count, (i) => chip(c, x, y - i * r * 0.28, r, i % 2 ? mix(fill, c.p.mid, 0.4) : fill))

export function feltBg(c: DrawCtx, kind: Felt): string {
  if (c.detail < 1) return ''
  const col = lighten(c.p.mid, 0.25)
  if (kind === 'rings') return times(3, (i) => circle(160, 90, 150 - i * 40, 'none', `stroke="${col}" stroke-width="1.4" opacity=".16"`))
  if (kind === 'diamond' && c.detail >= 2) return line(times(9, (i) => `M${i * 44 - 80} 0l90 180M${i * 44 + 40} 0l-90 180`), col, 0.6, 'opacity=".18"')
  if (kind === 'check' && c.detail >= 2) return times(6, (i) => rect(i * 56 - 10, 0, 28, 180, col, 'opacity=".07"'))
  return ''
}
