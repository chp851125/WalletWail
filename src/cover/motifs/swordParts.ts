import { celestial, clouds, skyBg } from '../kit.ts'
import type { DrawCtx } from '../types.ts'
import { circle, darken, lighten, line, mix, n, path, polygon, rect, stars, times } from '../util.ts'

export type BladeKind = 'straight' | 'curved' | 'great' | 'rapier'
export type GuardKind = 'bar' | 'wing' | 'round'
export type Backdrop = 'sunset' | 'night' | 'dust'
export interface SwordOpts {
  count: number; blade: BladeKind; guard: GuardKind; gem: boolean; stones: number
  banner: boolean; sparks: number; bg: Backdrop
}

export const steel = (c: DrawCtx) => mix('#dfe8f0', c.p.accent, 0.12)

// 局部座標：護手在 (0,0)，劍尖朝上、劍柄朝下
export function drawSword(c: DrawCtx, o: SwordOpts, len: number): string {
  const col = steel(c)
  const w = o.blade === 'great' ? 9 : o.blade === 'rapier' ? 2.6 : 5.5
  const L = o.blade === 'great' ? len * 1.2 : len
  let blade: string
  if (o.blade === 'curved') {
    blade = path(`M${-w} 0Q${n(-w * 2.4)} ${n(-L * 0.5)} ${n(w * 3)} ${n(-L)}Q${n(w * 2.2)} ${n(-L * 0.5)} ${w} 0z`, col)
  } else {
    blade = polygon([[-w, 0], [-w, -L + w * 2], [0, -L], [w, -L + w * 2], [w, 0]], col)
  }
  const gripLen = Math.round(len * 0.28)
  if (c.detail >= 2) blade += line(o.blade === 'curved' ? `M0 -4Q${-w} ${n(-L * 0.5)} ${n(w * 2.4)} ${n(-L + 6)}` : `M0 -2V${n(-L + 8)}`, darken(col, 0.3), 0.9, 'opacity=".7"')
  if (c.detail >= 3) blade += line(`M${-w * 0.6} -4V${-L * 0.5}`, '#fff', 0.8, 'opacity=".6"')
  const gw = o.blade === 'great' ? 22 : o.blade === 'rapier' ? 12 : 16
  let guard: string
  if (o.guard === 'bar') guard = rect(-gw, -3, gw * 2, 6, c.p.accent, 'rx="2"')
  else if (o.guard === 'wing') guard = path(`M${-gw} -9Q${-gw * 0.4} 1 0 -2Q${gw * 0.4} 1 ${gw} -9Q${gw * 0.7} 6 0 5Q${-gw * 0.7} 6 ${-gw} -9z`, c.p.accent)
  else guard = circle(0, 0, gw * 0.65, 'none', `stroke="${c.p.accent}" stroke-width="3"`) + rect(-gw, -1.5, gw * 2, 3, c.p.accent)
  const grip = rect(-2.4, 3, 4.8, gripLen, darken(c.p.mid, 0.4)) + (c.detail >= 2 ? line('M-2.4 8l4.8 3M-2.4 14l4.8 3', c.p.accent, 0.9) : '')
  const pommel = circle(0, 6 + gripLen, 4.2, c.p.accent)
  const gem = o.gem && c.detail >= 1 ? circle(0, 0, 3, c.p2.b, 'stroke="#fff" stroke-width=".7"') : ''
  return blade + (c.detail >= 1 ? guard : rect(-gw, -2, gw * 2, 4, c.p.accent)) + grip + pommel + gem
}

export function backdrop(c: DrawCtx, o: SwordOpts): string {
  if (o.bg === 'sunset') {
    return skyBg(c, mix(c.p.bg, c.p2.a, 0.3), mix(c.p.mid, c.p.accent, 0.55)) + circle(c.r(100, 220), c.r(95, 115), c.r(26, 42), c.p.accent, 'opacity=".8"') + clouds(c, 3, 20, 80, lighten(c.p.accent, 0.4), 0.3)
  }
  if (o.bg === 'night') {
    return skyBg(c, darken(c.p.bg, 0.4), mix(c.p.mid, c.p.bg, 0.5)) + (c.detail >= 1 ? stars(c.rnd, 12 + c.detail * 6, '#fff', 100) : '') + celestial(c, 'moon', c.r(40, 280), c.r(24, 50), c.r(12, 20))
  }
  return skyBg(c, mix(c.p.bg, '#665', 0.25), mix(c.p.mid, '#887', 0.4)) +
    (c.detail >= 2 ? times(5, () => circle(c.r(10, 310), c.r(70, 140), c.r(18, 40), '#a99', 'opacity=".15"')) : '')
}

export const groundBand = (c: DrawCtx, y: number) => polygon([[-5, 190], [-5, y], [80, y - c.r(2, 8)], [200, y + c.r(0, 4)], [325, y - c.r(2, 8)], [325, 190]], darken(c.p.bg, 0.45))

export const rock = (c: DrawCtx, x: number, y: number, s: number) =>
  polygon([[x - s, y], [x - s * 0.8, y - s * 0.6], [x - s * 0.2, y - s * 0.95], [x + s * 0.5, y - s * 0.7], [x + s * 0.95, y]], mix(c.p.mid, '#778', 0.4)) +
  (c.detail >= 2 ? polygon([[x + s * 0.5, y - s * 0.7], [x + s * 0.95, y], [x + s * 0.1, y]], darken(c.p.mid, 0.3), 'opacity=".6"') : '')

export const bannerAt = (c: DrawCtx, x: number, y: number, h: number) =>
  line(`M${n(x)} ${n(y)}V${n(y - h)}`, darken(c.p.mid, 0.4), 1.8) +
  path(`M${n(x)} ${n(y - h)}h${n(h * 0.5)}l${n(-h * 0.12)} ${n(h * 0.14)}l${n(h * 0.12)} ${n(h * 0.14)}h${n(-h * 0.5)}z`, c.p2.b) +
  (c.detail >= 3 ? circle(x + h * 0.2, y - h * 0.86, h * 0.07, lighten(c.p2.b, 0.6)) : '')
