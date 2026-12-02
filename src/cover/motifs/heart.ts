import { sigBucket } from '../kit.ts'
import { heartP, sparkleP } from '../props.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, gradient, lighten, line, mix, n, path, polygon, rect, times, xform } from '../util.ts'

interface Opts { size: number; x: number; rot: number; smalls: number; bokeh: number; stars: number; ribbon: boolean; dir: number }
type Scene = (c: DrawCtx, o: Opts) => string

// 背景漸層：方向 0–3 = 由上、由下、由左、由右
function bg(c: DrawCtx, o: Opts): string {
  if (c.detail < 1) return ''
  const a = mix(c.p.bg, c.p.mid, 0.2)
  const b = mix(c.p.mid, c.p.accent, 0.3)
  const [from, to] = o.dir % 2 ? [b, a] : [a, b]
  return gradient(`${c.uid}-hbg`, from, to, o.dir < 2) + rect(0, 0, 320, 180, `url(#${c.uid}-hbg)`)
}
const bokeh = (c: DrawCtx, o: Opts) =>
  c.detail >= 2 ? times(Math.min(o.bokeh, c.detail * 4), () => circle(c.r(0, 320), c.r(0, 180), c.r(6, 24), lighten(c.p.accent, c.r(0.2, 0.7)), `opacity="${n(c.r(0.08, 0.2))}"`)) : ''
const twinkles = (c: DrawCtx, o: Opts) =>
  c.detail >= 2 ? times(Math.min(o.stars, c.detail * 2), () => sparkleP(c.r(14, 306), c.r(14, 166), c.r(5, 11), '#fff')) : ''
const tone = (c: DrawCtx, _o?: Opts) => (c.detail >= 1 ? `url(#${c.uid}-heart)` : c.p.accent)
const defs = (c: DrawCtx) => (c.detail >= 1 ? gradient(`${c.uid}-heart`, lighten(c.p.accent, 0.35), darken(c.p.accent, 0.3), true) : '')
const smalls = (c: DrawCtx, o: Opts, avoidX = 160, avoidR = 60) =>
  times(Math.min(o.smalls, c.detail === 0 ? 2 : 4 + c.detail * 5), () => {
    let x = c.r(10, 310)
    if (Math.abs(x - avoidX) < avoidR) x += x < avoidX ? -avoidR : avoidR
    return heartP(x, c.r(14, 166), c.r(4, 12), lighten(c.p.accent, c.r(0.1, 0.6)), c.detail >= 1 ? `opacity="${n(c.r(0.35, 0.9))}"` : '')
  })
const gloss = (c: DrawCtx, x: number, y: number, s: number) =>
  c.detail >= 1 ? line(`M${n(x - s * 0.82)} ${n(y - s * 0.2)}Q${n(x - s * 0.74)} ${n(y - s * 0.66)} ${n(x - s * 0.32)} ${n(y - s * 0.6)}`, '#fff', s * 0.11, 'opacity=".7" stroke-linecap="round"') : ''
const big = (c: DrawCtx, x: number, y: number, s: number, rot: number, fill: string, extra = '') =>
  xform(x, y, 1, rot, heartP(0, 0, s, fill, extra) + gloss(c, 0, 0, s) + (c.detail >= 3 ? circle(-s * 0.86, s * 0.02, s * 0.06, '#fff', 'opacity=".7"') : ''))
const ribbon = (c: DrawCtx, x: number, y: number, w: number) =>
  c.detail >= 3 ? path(`M${n(x - w)} ${n(y - 8)}Q${n(x)} ${n(y + 8)} ${n(x + w)} ${n(y - 8)}v18Q${n(x)} ${n(y + 26)} ${n(x - w)} ${n(y + 10)}z`, lighten(c.p.accent, 0.6)) : ''

const scenes: Scene[] = [
  // 0 單心
  (c, o) => bg(c, o) + defs(c) + bokeh(c, o) + smalls(c, o, o.x) + (c.detail >= 3 ? circle(o.x, 78, o.size * 1.8, lighten(c.p.accent, 0.5), 'opacity=".09"') : '') + big(c, o.x, 80, o.size, o.rot, tone(c, o)) + (o.ribbon ? ribbon(c, o.x, 135, o.size * 1.2) : '') + twinkles(c, o),
  // 1 雙心交疊
  (c, o) => bg(c, o) + defs(c) + bokeh(c, o) + smalls(c, o, o.x, 80) + big(c, o.x - o.size * 0.5, 74, o.size * 0.9, o.rot - 14, tone(c, o)) + big(c, o.x + o.size * 0.5, 92, o.size * 0.8, o.rot + 14, mix(c.p.accent, c.p.mid, 0.45)) + twinkles(c, o),
  // 2 心形氣球束
  (c, o) => {
    const k = Math.min(c.ri(3, 6), c.detail + 2)
    const tones = [c.p.accent, c.p2.a, c.p2.b, lighten(c.p.accent, 0.4), c.p2.c, mix(c.p.accent, c.p.mid, 0.4)]
    return bg(c, o) + defs(c) + bokeh(c, o) + times(k, (i) => {
      const x = o.x + (i - k / 2) * o.size * 1.2 + c.r(-8, 8)
      const y = c.r(34, 74) + (i % 2) * 14
      return line(`M${n(x)} ${n(y + o.size * 0.9)}Q${n(x + c.r(-10, 10))} ${n(130)} ${n(o.x)} 170`, '#ddd', 0.9) + big(c, x, y, o.size * c.r(0.5, 0.75), c.r(-20, 20), i === 0 ? tone(c, o) : tones[i % 6])
    }) + twinkles(c, o)
  },
  // 3 心形鎖與鑰匙
  (c, o) => {
    const x = o.x
    return bg(c, o) + defs(c) + bokeh(c, o) + big(c, x, 70, o.size, 0, tone(c, o)) + (c.detail >= 1 ? rect(x - 5, 66, 10, 20, darken(c.p.accent, 0.5), 'rx="3"') + circle(x, 70, 5, darken(c.p.accent, 0.5)) : '') +
      xform(x + o.size * c.r(1.2, 1.6), 134, 1, c.r(-30, -10), heartP(0, 0, 9, '#e0a431') + rect(8, -2, 40, 4, '#e0a431') + rect(38, -2, 4, 10, '#e0a431') + rect(30, -2, 4, 8, '#e0a431')) + (c.detail >= 2 ? line(`M${n(x - 12)} ${n(70 - o.size * 0.4)}v-14a12 12 0 0 1 24 0v14`, '#c9c9c9', 4) : '') + twinkles(c, o)
  },
  // 4 心電圖
  (c, o) => {
    const y = c.r(86, 100)
    const beats = c.ri(2, 4)
    let d = `M0 ${n(y)}`
    for (let i = 0; i < beats; i++) {
      const x0 = (320 / beats) * i
      const w = 320 / beats
      d += `H${n(x0 + w * 0.25)}l${n(w * 0.05)} -8l${n(w * 0.05)} 8h${n(w * 0.06)}l${n(w * 0.05)} -${n(o.size * 1.6)}l${n(w * 0.06)} ${n(o.size * 2.2)}l${n(w * 0.05)} -${n(o.size * 0.6)}`
    }
    d += 'H320'
    return bg(c, o) + defs(c) + bokeh(c, o) + (c.detail >= 1 ? line(times(8, (i) => `M${i * 40} 0V180`) + times(5, (i) => `M0 ${i * 40}H320`), '#fff', 0.5, 'opacity=".1"') : '') +
      (c.detail >= 2 ? line(d, c.p.accent, 7, 'opacity=".25" stroke-linejoin="round"') : '') + line(d, lighten(c.p.accent, 0.5), 2.4, 'stroke-linejoin="round"') + big(c, c.r(240, 280), 40, o.size * 0.45, o.rot, tone(c, o)) + twinkles(c, o)
  },
  // 5 愛心雨
  (c, o) => bg(c, o) + defs(c) + bokeh(c, o) + times(Math.min(o.smalls + 6, 6 + c.detail * 6), (i) => {
    const s = c.r(5, 14)
    return heartP(c.r(10, 310), c.r(10, 170), s, i % 3 === 0 ? tone(c, o) : lighten(c.p.accent, c.r(0.1, 0.6)), `opacity="${n(c.r(0.5, 1))}" transform="rotate(${n(c.r(-25, 25))} 160 90)"`)
  }) + (c.detail >= 2 ? line(times(8, () => { const x = c.r(0, 320); return `M${n(x)} ${n(c.r(0, 150))}v${n(c.r(10, 28))}` }), '#fff', 0.8, 'opacity=".3"') : '') + twinkles(c, o),
  // 6 心形花環
  (c, o) => {
    const k = Math.min(Math.max(8, o.smalls), 6 + c.detail * 4)
    const R = o.size * 1.5
    return bg(c, o) + defs(c) + bokeh(c, o) + times(k, (i) => {
      const a = (Math.PI * 2 * i) / k
      const x = 160 + Math.cos(a) * R * 1.4
      const y = 90 + Math.sin(a) * R * 0.95
      return big(c, x, y, c.r(7, 11), (a * 180) / Math.PI + 90, i % 2 ? c.p2.a : tone(c, o))
    }) + big(c, 160, 88, o.size * 0.55, o.rot * 0.4, tone(c, o)) + ribbon(c, 160, 150, o.size) + twinkles(c, o)
  },
  // 7 破碎的心與修補
  (c, o) => {
    const x = o.x
    const zig: [number, number][] = [[x, 0], [x + c.r(3, 8), 50], [x - c.r(4, 8), 76], [x + c.r(3, 8), 100], [x - c.r(2, 6), 126], [x, 180]]
    const clip = (id: string, pts: [number, number][]) => `<clipPath id="${c.uid}-${id}">${polygon(pts, '#000')}</clipPath>`
    const half = (id: string, dx: number, rot: number) =>
      `<g clip-path="url(#${c.uid}-${id})" transform="translate(${dx} 0) rotate(${n(rot)} ${n(x)} 90)">${heartP(x, 82, o.size, id === 'hl' ? tone(c, o) : mix(c.p.accent, c.p.mid, 0.3))}${gloss(c, x, 82, o.size)}</g>`
    return bg(c, o) + defs(c) + bokeh(c, o) + clip('hl', [[0, 0], ...zig, [0, 180]]) + clip('hr', [[320, 0], ...zig, [320, 180]]) + half('hl', -5, -4) + half('hr', 5, 4) +
      (c.detail >= 1 ? line(`M${zig.map(([zx, zy]) => `${n(zx)} ${n(zy)}`).join('L')}`, '#fff', 1.6, 'opacity=".7" stroke-linejoin="round"') : '') +
      (c.detail >= 2 ? times(3, (i) => rect(x - 12, 76 + i * 14, 24, 5, '#f4e3c0', `transform="rotate(${n(c.r(-30, 30))} ${n(x)} ${n(78 + i * 14)})"`)) : '') + smalls(c, o, x, 90) + twinkles(c, o)
  },
]

export const heart: MotifFn = (c) => {
  const o: Opts = {
    size: c.r(26, 56), x: c.r(130, 190), rot: c.r(-14, 14), smalls: c.ri(8, 30), bokeh: c.ri(2, 12), stars: c.ri(1, 8), ribbon: c.chance(0.5), dir: c.ri(0, 3),
  }
  c.sig('scene', c.variant)
  c.sig('size', sigBucket(o.size, 8))
  c.sig('x', sigBucket(o.x, 20))
  c.sig('rot', sigBucket(o.rot, 7))
  c.sig('smalls', sigBucket(o.smalls, 4))
  c.sig('bokeh', sigBucket(o.bokeh, 3))
  c.sig('stars', o.stars)
  c.sig('ribbon', o.ribbon)
  c.sig('gradient', o.dir)
  return scenes[c.variant](c, o)
}
