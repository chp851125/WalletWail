import { celestial, clouds, common, pine, sigBucket, skyBg } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, polygon, rect, stars, times } from '../util.ts'

interface Opts { peaks: number; h: number; snow: number; layers: number; pines: number; camp: 'tent' | 'flag' | 'none'; reflect: boolean }
type K = ReturnType<typeof common>
type Scene = (c: DrawCtx, k: K, o: Opts) => string

// 山峰與雪帽；snow 為雪線高度佔山高的比例（越小雪越多）
function peak(c: DrawCtx, x: number, base: number, w: number, h: number, col: string, snow: number): string {
  const top = base - h
  const skew = c.r(-0.15, 0.15) * w
  const body = polygon([[x - w, base], [x - w * 0.35, top + h * 0.35], [x + skew, top], [x + w * 0.4, top + h * 0.3], [x + w, base]], col)
  if (c.detail < 1 || snow >= 0.95) return body
  const sy = top + h * snow
  const sl = x - w * (1 - snow) * 1.0
  const sr = x + w * (1 - snow) * 1.0
  return body + polygon([[sl, sy], [x + skew, top], [sr, sy], [(sr + x) / 2, sy - h * 0.06], [x + skew * 0.3, sy + h * 0.05], [(sl + x) / 2, sy - h * 0.04]], '#f2f6fa', 'opacity=".95"') +
    (c.detail >= 3 ? polygon([[x + skew, top], [x + w * 0.4, top + h * 0.3], [x + w * 0.2, base], [x + skew * 0.5, base - h * 0.3]], darken(col, 0.3), 'opacity=".3"') : '')
}
const range = (c: DrawCtx, o: Opts, base: number, col0: string, col1: string, x0 = 0, x1 = 320) => {
  const k = Math.min(o.peaks, c.detail === 0 ? 2 : c.detail + 3)
  return times(k, (i) => {
    const t = k === 1 ? 0.5 : i / (k - 1)
    return peak(c, x0 + (x1 - x0) * t + c.r(-14, 14), base, c.r(46, 84), o.h * c.r(0.6, 1.2), mix(col0, col1, c.r(0.2, 0.9)), o.snow)
  })
}
const mist = (c: DrawCtx, o: Opts, y0: number, y1: number, col = '#fff') =>
  times(Math.min(o.layers, c.detail), () => ellipse(c.r(40, 280), c.r(y0, y1), c.r(60, 130), c.r(5, 11), col, `opacity="${n(c.r(0.2, 0.45))}"`))
const pines = (c: DrawCtx, o: Opts, base: number, col: string) =>
  c.detail >= 2 ? times(Math.min(o.pines, c.detail * 3), () => pine(c.r(8, 312), base + c.r(0, 10), c.r(18, 36), col, 3)) : ''
const tent = (c: DrawCtx, x: number, y: number, s: number) =>
  polygon([[x - 14 * s, y], [x, y - 20 * s], [x + 14 * s, y]], c.p2.b) + polygon([[x - 3 * s, y], [x, y - 20 * s], [x + 3 * s, y]], darken(c.p2.b, 0.4)) +
  (c.detail >= 3 ? line(`M${n(x - 14 * s)} ${n(y)}H${n(x + 14 * s)}`, '#222', 1) : '')
const flag = (c: DrawCtx, x: number, y: number) =>
  line(`M${n(x)} ${n(y)}v-16`, '#ccc', 1.4) + polygon([[x, y - 16], [x + 10, y - 13], [x, y - 10]], c.p2.a)
const campAt = (c: DrawCtx, o: Opts, x: number, y: number) =>
  o.camp === 'tent' ? tent(c, x, y, c.r(0.9, 1.4)) : o.camp === 'flag' ? flag(c, x, y) : ''
const sunGlow = (c: DrawCtx, x: number, y: number, r: number) =>
  c.detail >= 2 ? circle(x, y, r * 2.4, lighten(c.p.accent, 0.4), 'opacity=".12"') : ''

const scenes: Scene[] = [
  // 0 日出群峰
  (c, k, o) => {
    const sx = c.r(90, 230)
    return skyBg(c, mix(c.p.bg, c.p2.a, 0.2), mix(c.p.mid, c.p.accent, 0.55)) + sunGlow(c, sx, 100, 22) + circle(sx, c.r(86, 104), c.r(18, 28), lighten(c.p.accent, 0.3)) + clouds(c, k.cloudCount, 15, 60, lighten(c.p.accent, 0.5), 0.4) +
      range(c, o, 150, mix(c.p.mid, c.p.accent, 0.3), c.p.bg) + mist(c, o, 120, 150) + pines(c, o, 168, darken(c.p.bg, 0.5)) + rect(0, 168, 320, 12, darken(c.p.bg, 0.4)) + campAt(c, o, c.r(40, 280), 168)
  },
  // 1 夜空雪山
  (c, _k, o) => skyBg(c, darken(c.p.bg, 0.5), mix(c.p.mid, c.p.bg, 0.4)) + (c.detail >= 1 ? stars(c.rnd, 10 + c.detail * 8, '#fff', 100) : '') + circle(c.r(40, 280), c.r(24, 50), c.r(11, 18), '#f4f1d8') +
    range(c, o, 160, mix(c.p.mid, c.p.bg, 0.4), darken(c.p.bg, 0.3)) + pines(c, o, 172, darken(c.p.bg, 0.6)) + campAt(c, o, c.r(40, 280), 172),
  // 2 暴雪
  (c, _k, o) => skyBg(c, mix(c.p.bg, '#9ab', 0.4), mix(c.p.mid, '#cde', 0.5)) + range(c, o, 160, mix(c.p.mid, '#bcd', 0.4), mix(c.p.bg, '#89a', 0.5)) + pines(c, o, 172, mix(c.p.bg, '#456', 0.5)) +
    (c.detail >= 1 ? times(8 + c.detail * 14, () => circle(c.r(0, 320), c.r(0, 180), c.r(0.6, 2), '#fff', 'opacity=".8"')) : circle(c.r(100, 220), c.r(40, 80), 20, '#fff', 'opacity=".5"')) +
    (c.detail >= 2 ? line(times(10, () => `M${n(c.r(0, 320))} ${n(c.r(0, 140))}l${n(c.r(-30, -12))} ${n(c.r(8, 18))}`), '#fff', 1, 'opacity=".4"') : '') + campAt(c, o, c.r(40, 280), 174),
  // 3 孤山與湖面倒影
  (c, k, o) => {
    const x = c.r(120, 200)
    const w = c.r(70, 100)
    const h = o.h * c.r(1, 1.3)
    const col = mix(c.p.mid, c.p.bg, 0.35)
    return skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.4)) + celestial(c, k.kind, c.r(40, 280), c.r(30, 60), c.r(14, 22)) + clouds(c, k.cloudCount, 15, 55, lighten(c.p.mid, 0.4)) +
      peak(c, x, 110, w, h * 0.75, col, o.snow) + rect(0, 110, 320, 80, mix(c.p.mid, c.p.bg, 0.5)) +
      (o.reflect || c.detail >= 2 ? `<g opacity=".45" transform="translate(0 220) scale(1 -1)">${peak(c, x, 110, w, h * 0.75, col, o.snow)}</g>` : '') + (c.detail >= 2 ? line(times(5, () => `M${n(c.r(20, 280))} ${n(c.r(120, 170))}h${n(c.r(14, 40))}`), '#fff', 1, 'opacity=".25"') : '') + pines(c, o, 112, darken(c.p.bg, 0.5))
  },
  // 4 火山
  (c, k, o) => {
    const x = c.r(130, 190)
    const w = c.r(80, 110)
    const lava = c.p2.a
    return skyBg(c, darken(c.p.bg, 0.2), mix(c.p.mid, c.p2.a, 0.35)) + celestial(c, k.kind, c.r(30, 80), c.r(24, 50), c.r(10, 16)) + clouds(c, 2, 15, 60, darken(c.p.mid, 0.2), 0.5) +
      range(c, { ...o, peaks: 2 }, 160, mix(c.p.mid, c.p.bg, 0.5), darken(c.p.bg, 0.3)) +
      polygon([[x - w, 165], [x - 14, 80], [x + 14, 80], [x + w, 165]], darken(c.p.bg, 0.45)) +
      (c.detail >= 1 ? polygon([[x - 14, 80], [x + 14, 80], [x + 6, 98], [x + 2, 88], [x - 4, 104], [x - 10, 92]], lava) + polygon([[x - 4, 100], [x + 2, 100], [x + c.r(8, 30), 165], [x - c.r(8, 30), 165]], lava, 'opacity=".7"') : '') +
      (c.detail >= 2 ? times(c.ri(4, 8), () => circle(x + c.r(-30, 30), c.r(30, 76), c.r(1.5, 3.5), lava)) + ellipse(x, 62, c.r(26, 44), c.r(10, 18), darken(c.p.bg, 0.2), 'opacity=".6"') : '') + rect(0, 165, 320, 20, darken(c.p.bg, 0.5)) + campAt(c, o, c.r(30, 70), 166)
  },
  // 5 登山營地帳篷
  (c, _k, o) => {
    const near = c.r(120, 210)
    return skyBg(c, darken(c.p.bg, 0.3), mix(c.p.mid, c.p.accent, 0.3)) + (c.detail >= 1 ? stars(c.rnd, 8 + c.detail * 6, '#fff', 90) : '') + range(c, o, 130, mix(c.p.mid, c.p.bg, 0.4), darken(c.p.bg, 0.2)) + polygon([[-5, 190], [-5, 150], [100, 140], [200, 148], [325, 138], [325, 190]], darken(c.p.bg, 0.45)) +
      tent(c, near, 158, c.r(1.5, 2.1)) + (c.detail >= 1 ? tent(c, near + c.r(40, 64), 160, c.r(1, 1.4)) : '') + (c.detail >= 2 ? circle(near - c.r(24, 40), 160, c.r(5, 8), c.p2.a, 'opacity=".9"') + circle(near - 30, 160, 16, c.p2.a, 'opacity=".15"') : '') + pines(c, o, 168, darken(c.p.bg, 0.6))
  },
  // 6 雲海之上
  (c, k, o) => skyBg(c, mix(c.p.bg, c.p.accent, 0.15), mix(c.p.mid, c.p2.c, 0.3)) + celestial(c, k.kind, c.r(40, 280), c.r(30, 60), c.r(14, 22)) +
    range(c, { ...o, peaks: Math.min(o.peaks, 4) }, 150, mix(c.p.mid, c.p.accent, 0.2), c.p.bg) + times(Math.max(1, Math.min(o.layers + 1, c.detail + 1)), (i) => ellipse(c.r(60, 260), 140 + i * 14 + c.r(-3, 3), c.r(110, 190), c.r(10, 18), i % 2 ? '#e6eef6' : '#fff', `opacity="${n(0.85 - i * 0.12)}"`)) + rect(0, 168, 320, 14, '#e6eef6', 'opacity=".9"') + campAt(c, o, c.r(40, 280), 150),
  // 7 峽谷
  (c, k, o) => {
    const wall = (side: number, col: string) => {
      const t = c.r(70, 110)
      const m1 = c.r(40, 90)
      const m2 = c.r(60, 100)
      const bt = c.r(90, 120)
      const x = (v: number) => (side < 0 ? v : 320 - v)
      return polygon([[x(-5), 190], [x(-5), 0], [x(t), 0], [x(m1), 60], [x(m2), 140], [x(bt), 190]], col)
    }
    const strata = (side: number) => c.detail >= 2 ? times(Math.min(o.layers + 2, 5), (i) => line(`M${side < 0 ? 0 : 320} ${30 + i * 28}h${n(side * -c.r(40, 80))}`, lighten(c.p.mid, 0.2), 1.4, 'opacity=".4"')) : ''
    return skyBg(c, mix(c.p.bg, c.p2.a, 0.2), mix(c.p.mid, c.p.accent, 0.45)) + celestial(c, k.kind, 160, c.r(28, 50), c.r(12, 20)) +
      wall(-1, darken(mix(c.p.mid, c.p2.a, 0.35), 0.55)) + wall(1, darken(mix(c.p.mid, c.p2.b, 0.3), 0.5)) + strata(-1) + strata(1) + (c.detail >= 1 ? polygon([[130, 190], [190, 190], [170, 140], [150, 140]], mix(c.p.mid, c.p.bg, 0.5), 'opacity=".8"') : '') + (c.detail >= 3 ? line('M145 190Q160 160 172 140', lighten(c.p.accent, 0.5), 3, 'opacity=".5"') : '')
  },
]

export const mountain: MotifFn = (c) => {
  const k = common(c, undefined, false)
  const o: Opts = {
    peaks: c.ri(2, 7), h: c.r(50, 110), snow: c.r(0.3, 0.8), layers: c.ri(0, 3), pines: c.ri(0, 8),
    camp: c.choice(['tent', 'flag', 'none'] as const), reflect: c.chance(0.5),
  }
  c.sig('peaks', o.peaks)
  c.sig('height', sigBucket(o.h, 15))
  c.sig('snowline', sigBucket(o.snow, 0.2))
  c.sig('mist', o.layers)
  c.sig('pines', o.pines)
  c.sig('camp', o.camp)
  c.sig('reflect', o.reflect)
  return scenes[c.variant](c, k, o)
}
