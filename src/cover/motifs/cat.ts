import { celestial, clouds, sigBucket, skyBg } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, polygon, rect, stars, times, xform } from '../util.ts'

type Ear = 'point' | 'round' | 'fold'
type Eye = 'round' | 'slit' | 'almond'
type Pat = 'stripe' | 'spot' | 'none'
interface Opts { fur: string; ear: Ear; eye: Eye; pat: Pat; whiskers: number; paws: number; iris: string }
type Scene = (c: DrawCtx, o: Opts) => string

function eyeAt(c: DrawCtx, o: Opts, x: number, y: number, s: number): string {
  const white = o.eye === 'round' ? circle(x, y, 6 * s, o.iris) : ellipse(x, y, 7 * s, o.eye === 'slit' ? 5 * s : 3.8 * s, o.iris)
  const pupil = o.eye === 'slit' ? ellipse(x, y, 1.5 * s, 5 * s, '#111') : o.eye === 'round' ? circle(x, y, 3 * s, '#111') : ellipse(x, y, 3 * s, 3.4 * s, '#111')
  return white + pupil + (c.detail >= 2 ? circle(x - 1.6 * s, y - 1.8 * s, 1.2 * s, '#fff') : '')
}
// 局部座標：頭中心在 (0,0)，寬約 ±26
function head(c: DrawCtx, o: Opts, s: number): string {
  const fur = o.fur
  const inner = darken(fur, 0.3)
  let ears: string
  if (o.ear === 'point') ears = polygon([[-24, -10], [-22, -36], [-6, -22]], fur) + polygon([[24, -10], [22, -36], [6, -22]], fur) + (c.detail >= 1 ? polygon([[-20, -14], [-20, -28], [-11, -21]], inner) + polygon([[20, -14], [20, -28], [11, -21]], inner) : '')
  else if (o.ear === 'round') ears = circle(-19, -22, 9, fur) + circle(19, -22, 9, fur) + (c.detail >= 1 ? circle(-19, -21, 5, inner) + circle(19, -21, 5, inner) : '')
  else ears = polygon([[-26, -8], [-24, -32], [-9, -22], [-12, -26]], fur) + polygon([[26, -8], [24, -32], [9, -22], [12, -26]], fur) + (c.detail >= 1 ? polygon([[-22, -14], [-22, -26], [-13, -22]], inner) + polygon([[22, -14], [22, -26], [13, -22]], inner) : '')
  let s0 = ears + ellipse(0, 0, 28, 24, fur)
  if (c.detail >= 2 && o.pat === 'stripe') s0 += times(3, (i) => line(`M${-6 + i * 6} -24v${8 + (i % 2) * 3}`, inner, 2.2))
  if (c.detail >= 2 && o.pat === 'spot') s0 += circle(-14, -8, 5, inner, 'opacity=".7"') + circle(12, 8, 4, inner, 'opacity=".7"')
  s0 += eyeAt(c, o, -11, -3, 1) + eyeAt(c, o, 11, -3, 1) + polygon([[-2.5, 5], [2.5, 5], [0, 8]], c.p2.b)
  if (c.detail >= 1) s0 += path('M0 8Q-4 13 -8 10M0 8Q4 13 8 10', 'none', 'stroke="#222" stroke-width="1" fill="none"')
  if (c.detail >= 2) s0 += times(Math.min(o.whiskers, 4) * 2, (i) => { const side = i % 2 ? 1 : -1; const k = Math.floor(i / 2); return line(`M${side * 10} ${n(8 + k * 2.4)}l${side * 22} ${n(-4 + k * 5)}`, '#fff', 0.8, 'opacity=".8"') })
  return `<g transform="scale(${s})">${s0}</g>`
}
function body(c: DrawCtx, o: Opts, sit = true): string {
  const fur = o.fur
  let s = sit ? path('M-26 0Q-30 -40 0 -44Q30 -40 26 0z', fur) : ellipse(0, -10, 36, 14, fur)
  if (sit) s += path('M26 -4Q58 -6 52 -36', 'none', `stroke="${fur}" stroke-width="7" stroke-linecap="round"`)
  if (c.detail >= 2) s += ellipse(-8, -3, 8, 4, darken(fur, 0.15)) + ellipse(8, -3, 8, 4, darken(fur, 0.15))
  return s
}
const paws = (c: DrawCtx, o: Opts) =>
  c.detail >= 2 ? times(Math.min(o.paws, c.detail * 2), () => {
    const x = c.r(15, 305)
    const y = c.r(20, 165)
    return xform(x, y, c.r(0.7, 1.3), c.r(-30, 30), circle(0, 2, 4, c.p2.a, 'opacity=".5"') + times(3, (i) => circle(-4 + i * 4, -3, 1.6, c.p2.a, 'opacity=".5"')))
  }) : ''
const yarn = (c: DrawCtx, x: number, y: number, r: number) => circle(x, y, r, c.p2.b) + (c.detail >= 2 ? line(`M${n(x - r * 0.7)} ${n(y - r * 0.2)}Q${n(x)} ${n(y - r)} ${n(x + r * 0.7)} ${n(y - r * 0.1)}M${n(x - r * 0.6)} ${n(y + r * 0.3)}Q${n(x)} ${n(y - r * 0.3)} ${n(x + r * 0.6)} ${n(y + r * 0.5)}`, lighten(c.p2.b, 0.4), 1) : '')
const roof = (c: DrawCtx, y: number) => polygon([[-5, 190], [-5, y + 18], [320, y - 14], [325, 190]], darken(c.p.bg, 0.5)) + (c.detail >= 2 ? times(6, (i) => line(`M${i * 60 - 10} ${n(y + 20 - i * 6)}l30 -${n(6)}`, darken(c.p.mid, 0.2), 1, 'opacity=".5"')) : '')

const scenes: Scene[] = [
  // 0 貓臉特寫
  (c, o) => skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.3)) + (c.detail >= 3 ? circle(160, 90, c.r(80, 100), c.p2.a, 'opacity=".12"') : '') + xform(160 + c.r(-10, 10), 92, 1, c.r(-8, 8), head(c, o, c.r(2.3, 3))) + paws(c, o),
  // 1 新月上的貓
  (c, o) => {
    const mx = c.r(120, 200)
    const cut = mix(darken(c.p.bg, 0.4), c.p.bg, 0.6)
    const moon = circle(mx, 118, 62, lighten(c.p.accent, 0.55)) + circle(mx + 26, 104, 54, cut)
    return skyBg(c, darken(c.p.bg, 0.4), c.p.bg) + (c.detail >= 1 ? stars(c.rnd, 10 + c.detail * 8, '#fff', 130) : '') + moon + xform(mx + c.r(-10, 10), 80, c.r(0.7, 1), 0, body(c, o) + `<g transform="translate(0 -52)">${head(c, o, 1)}</g>`) + paws(c, o)
  },
  // 2 屋頂望月貓
  (c, o) => skyBg(c, darken(c.p.bg, 0.3), mix(c.p.mid, c.p.bg, 0.4)) + celestial(c, 'moon', c.r(60, 260), c.r(30, 55), c.r(24, 36)) + clouds(c, 2, 20, 70, lighten(c.p.mid, 0.2), 0.3) + roof(c, 140) + xform(c.r(100, 220), 138, c.r(0.9, 1.3), 0, body(c, o) +`<g transform="translate(0 -52)">${head(c, o, 1)}</g>`) + paws(c, o),
  // 3 窗台貓
  (c, o) => {
    const fx = 50
    return skyBg(c, mix(c.p.bg, c.p2.a, 0.2), mix(c.p.mid, c.p.accent, 0.3)) + rect(fx, 18, 220, 130, mix(c.p.mid, '#9cd', 0.3), `stroke="${darken(c.p.bg, 0.4)}" stroke-width="6"`) + (c.detail >= 2 ? line(`M${fx + 110} 18V148M${fx} 83H${fx + 220}`, darken(c.p.bg, 0.4), 4) + celestial(c, 'moon', fx + c.r(30, 70), 50, 12) : '') +
      rect(fx - 12, 148, 244, 14, darken(c.p.mid, 0.45)) + xform(c.r(120, 210), 148, c.r(0.9, 1.2), 0, body(c, o) + `<g transform="translate(0 -50)">${head(c, o, 1)}</g>`) + (c.detail >= 3 ? rect(fx + 190, 126, 18, 22, c.p2.a) + circle(fx + 199, 120, 11, c.p2.c) : '')
  },
  // 4 一群小貓
  (c, o) => {
    const k = Math.min(c.ri(2, 4), c.detail + 2)
    return skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.25)) + rect(0, 150, 320, 40, darken(c.p.mid, 0.4)) + times(k, (i) => {
      const x = 60 + (i * 200) / Math.max(1, k - 1) + c.r(-10, 10)
      const f = i % 2 ? mix(o.fur, c.p2.c, 0.4) : o.fur
      return xform(x, c.r(116, 138), c.r(0.8, 1.3), c.r(-6, 6), head(c, { ...o, fur: f }, 1))
    }) + paws(c, o)
  },
  // 5 貓與毛線球
  (c, o) => skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.2)) + rect(0, 140, 320, 50, darken(c.p.mid, 0.35)) + xform(c.r(80, 130), 140, c.r(0.9, 1.2), 0, body(c, o, false) + `<g transform="translate(-30 -22)">${head(c, o, 0.8)}</g>`) +
    yarn(c, c.r(190, 250), 150, c.r(12, 20)) + (c.detail >= 1 ? line(`M${n(c.r(190, 250))} 160Q${n(c.r(140, 180))} ${n(c.r(170, 180))} 120 150`, c.p2.b, 1.6) : '') + paws(c, o),
  // 6 只畫貓眼特寫
  (c, o) => {
    const s = c.r(3.2, 4.2)
    return rect(0, 0, 320, 180, darken(o.fur, 0.55)) + (c.detail >= 2 ? times(10, () => line(`M${n(c.r(0, 320))} ${n(c.r(0, 60))}v${n(c.r(10, 40))}`, darken(o.fur, 0.3), 3, 'opacity=".6"')) : '') +
      eyeAt(c, o, 100 + c.r(-6, 6), 92, s) + eyeAt(c, o, 220 + c.r(-6, 6), 92, s) + (c.detail >= 1 ? polygon([[150, 128], [170, 128], [160, 140]], c.p2.b) : '') + (c.detail >= 3 ? line('M40 60Q100 30 150 50M280 60Q220 30 170 50', darken(o.fur, 0.2), 3) : '')
  },
  // 7 貓與魚骨
  (c, o) => skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.2)) + ellipse(160, 150, 120, 14, darken(c.p.mid, 0.4)) + xform(c.r(80, 120), 150, c.r(0.9, 1.2), 0, body(c, o) + `<g transform="translate(0 -52)">${head(c, o, 1)}</g>`) +
    (() => {
      const x = c.r(200, 240)
      const bone = c.detail >= 1 ? times(5, (i) => line(`M${x - 10 + i * 9} 128l${n(-5)} ${n(-10)}M${x - 10 + i * 9} 128l-5 10`, '#eee', 1.6)) : ''
      return line(`M${x - 18} 128H${x + 40}`, '#eee', 3) + polygon([[x + 40, 128], [x + 52, 120], [x + 52, 136]], '#eee') + circle(x - 24, 128, 7, '#eee') + bone
    })() + paws(c, o),
]

export const cat: MotifFn = (c) => {
  const fur = c.choice([mix(c.p.mid, c.p.accent, 0.45), lighten(c.p2.c, 0.1), darken(c.p.mid, 0.2), lighten(c.p.accent, 0.5), mix(c.p.bg, '#fff', 0.25)])
  const o: Opts = {
    fur, ear: c.choice(['point', 'round', 'fold'] as Ear[]), eye: c.choice(['round', 'slit', 'almond'] as Eye[]), pat: c.choice(['stripe', 'spot', 'none'] as Pat[]),
    whiskers: c.ri(2, 4), paws: c.ri(0, 6), iris: c.choice(['#e8c54a', '#7fd18b', '#6fc0e8', c.p2.a]),
  }
  c.sig('scene', c.variant)
  c.sig('fur', fur)
  c.sig('ear', o.ear)
  c.sig('eye', o.eye)
  c.sig('pattern', o.pat)
  c.sig('whiskers', o.whiskers)
  c.sig('paws', sigBucket(o.paws, 2))
  c.sig('iris', o.iris)
  return scenes[c.variant](c, o)
}
