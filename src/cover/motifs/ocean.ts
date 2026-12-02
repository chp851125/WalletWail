import { celestial, clouds, common, sigBucket, skyBg, waveBand } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, place, polygon, rect, times, xform } from '../util.ts'

type Boat = 'sail' | 'steam' | 'pirate'
interface Opts { layers: number; wl: number; amp: number; boat: Boat; boats: number; life: number; bubbles: number }
type K = ReturnType<typeof common>
type Scene = (c: DrawCtx, k: K, o: Opts) => string

const sea = (c: DrawCtx) => mix(c.p.mid, c.p.bg, 0.2)
function waves(c: DrawCtx, o: Opts, top: number, from: string, to: string): string {
  const total = Math.min(o.layers, c.detail + 1)
  return times(total, (i) => waveBand(top + i * c.r(9, 14), o.amp * c.r(0.7, 1.3), o.wl * (c.detail <= 1 ? 1.8 : 1) * c.r(0.8, 1.2), mix(from, to, total === 1 ? 0.5 : i / (total - 1))))
}
const bubbles = (c: DrawCtx, count: number, y0: number, y1: number) =>
  c.detail >= 2 ? times(count, () => circle(c.r(5, 315), c.r(y0, y1), c.r(1, 3.4), 'none', 'stroke="#fff" stroke-width=".8" opacity=".6"')) : ''
const deep = (c: DrawCtx, top: string, bottom: string) => skyBg(c, top, bottom)

function boat(c: DrawCtx, kind: Boat, x: number, y: number, s: number, fill: string): string {
  const hull = polygon([[-24, 0], [24, 0], [16, 9], [-18, 9]], fill)
  let inner = hull
  if (kind === 'sail') {
    inner += line('M0 0V-44', fill, 1.6) + polygon([[2, -42], [2, -4], [24, -4]], lighten(c.p.accent, 0.5)) + polygon([[-2, -36], [-2, -4], [-16, -4]], c.p2.a)
  } else if (kind === 'steam') {
    inner += rect(-10, -12, 20, 12, lighten(c.p.mid, 0.3)) + rect(-3, -22, 6, 10, fill) + (c.detail >= 2 ? circle(-2, -28, 4, '#fff', 'opacity=".5"') + circle(4, -34, 5, '#fff', 'opacity=".35"') : '')
  } else {
    inner += times(3, (i) => line(`M${-14 + i * 14} 0V-40`, fill, 1.6)) +
      (c.detail >= 1 ? times(3, (i) => path(`M${-14 + i * 14 - 8} -36h16l-2 22l-4 -3l-3 3l-3 -3l-4 3z`, i === 1 ? c.p2.b : lighten(fill, 0.25))) : '')
  }
  return xform(x, y, s, 0, inner)
}
const boats = (c: DrawCtx, o: Opts, y0: number, y1: number, fill: string) =>
  times(Math.min(o.boats, c.detail === 0 ? 1 : 3), (i) => boat(c, o.boat, 60 + (i * 220) / Math.max(1, o.boats) + c.r(-20, 20), c.r(y0, y1), c.r(0.7, 1.4) / (i + 1) ** 0.3, fill))
const fish = (x: number, y: number, s: number, col: string, flip: number) =>
  place(x, y, s, ellipse(0, 0, 9, 4.5, col) + polygon([[-8, 0], [-15, -5], [-15, 5]], col) + circle(5, -1, 1, '#111'), flip)

const scenes: Scene[] = [
  // 0 帆船
  (c, k, o) => skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.4)) + celestial(c, k.kind, c.r(50, 270), c.r(55, 85), c.r(18, 28)) + clouds(c, k.cloudCount, 15, 60, lighten(c.p.mid, 0.4)) +
    waves(c, o, 105, sea(c), darken(c.p.bg, 0.2)) + boats(c, o, 118, 140, darken(c.p.bg, 0.5)),
  // 1 燈塔
  (c, _k, o) => {
    const x = c.r(200, 270)
    const rock = polygon([[x - 50, 190], [x - 30, 140], [x + 30, 138], [x + 55, 190]], darken(c.p.bg, 0.5))
    const tower = polygon([[x - 9, 138], [x + 9, 138], [x + 6, 78], [x - 6, 78]], '#eee') + (c.detail >= 2 ? times(3, (i) => rect(x - 8 + i * 0.6, 88 + i * 16, 16 - i * 1.2, 7, c.p.accent)) : '')
    const lamp = rect(x - 7, 70, 14, 8, c.p2.a) + polygon([[x - 9, 70], [x, 60], [x + 9, 70]], darken(c.p.bg, 0.5))
    const beam = c.detail >= 2 ? polygon([[x, 74], [x - c.r(150, 230), 55], [x - c.r(150, 230), 95]], c.p2.a, 'opacity=".22"') : ''
    return skyBg(c, darken(c.p.bg, 0.3), mix(c.p.mid, c.p.bg, 0.5)) + celestial(c, 'moon', c.r(30, 120), c.r(25, 50), c.r(12, 20)) + clouds(c, 2, 20, 70, lighten(c.p.mid, 0.2), 0.3) +
      waves(c, o, 118, sea(c), darken(c.p.bg, 0.3)) + beam + rock + tower + lamp + boats(c, { ...o, boats: 1 }, 128, 150, darken(c.p.bg, 0.6))
  },
  // 2 潛水艇
  (c, _k, o) => {
    const x = c.r(120, 200)
    const y = c.r(75, 105)
    const sub = ellipse(0, 0, 44, 15, c.choice([c.p2.a, c.p.accent])) + rect(-10, -26, 20, 14, darken(c.p.accent, 0.3)) + rect(2, -34, 3, 10, '#333') +
      (c.detail >= 2 ? times(3, (i) => circle(-20 + i * 16, -1, 3.4, lighten(c.p.mid, 0.6))) : '') + (c.detail >= 1 ? polygon([[-44, 0], [-56, -9], [-56, 9]], darken(c.p.accent, 0.3)) : '')
    return deep(c, mix(c.p.mid, '#9cd', 0.3), darken(c.p.bg, 0.4)) + (c.detail >= 2 ? polygon([[x + 44, y], [x + c.r(110, 160), y - 30], [x + c.r(110, 160), y + 40]], '#fff', 'opacity=".1"') : '') +
      xform(x, y, c.r(1, 1.5), c.r(-8, 8), sub) + rect(0, 160, 320, 30, darken(c.p.bg, 0.5)) + bubbles(c, o.bubbles, 20, 160) +
      (c.detail >= 3 ? times(c.ri(4, 9), () => polygon([[c.r(0, 320), 165], [c.r(0, 320) + 6, 150], [c.r(0, 320) + 12, 165]], darken(c.p.mid, 0.5))) : '')
  },
  // 3 深海發光
  (c, _k, o) => deep(c, darken(c.p.bg, 0.5), darken(c.p.bg, 0.7)) +
    times(Math.max(2, Math.min(o.life + 1, c.detail + 1)), (i) => {
      const x = c.r(30, 290)
      const y = c.r(30, 120)
      const s = c.r(0.7, 1.9)
      const col = c.choice([c.p2.a, c.p2.b, c.p2.c, c.p.accent])
      return xform(x, y, s, c.r(-12, 12), circle(0, 4, 24, col, 'opacity=".13"') + path('M-14 6a14 14 0 0 1 28 0z', col) + (c.detail >= 1 ? times(5, (j) => line(`M${-10 + j * 5} 6q${i % 2 ? 4 : -4} 12 0 24`, col, 1.2, 'opacity=".8"')) : ''))
    }) + (c.detail >= 2 ? times(o.bubbles * 2, () => circle(c.r(0, 320), c.r(0, 180), c.r(0.6, 1.6), c.p2.c, 'opacity=".7"')) : '') + (c.detail >= 3 ? ellipse(c.r(100, 220), 185, c.r(80, 150), 12, darken(c.p.mid, 0.5)) : ''),
  // 4 鯨魚
  (c, k, o) => {
    const x = c.r(100, 220)
    const y = c.r(112, 130)
    const whale = path('M-60 0Q-50 -34 0 -30Q44 -26 58 0Q40 14 0 12Q-40 14 -60 0z', darken(c.p.mid, 0.25)) + path('M-60 0Q-82 -10 -84 -28Q-66 -22 -58 -12z', darken(c.p.mid, 0.25)) +
      (c.detail >= 2 ? path('M-40 4Q0 18 50 4Q20 12 -40 4z', lighten(c.p.mid, 0.3)) + circle(34, -12, 2, '#111') : '')
    const spout = c.detail >= 2 ? line(`M${x + 20} ${y - 30}v-22`, '#fff', 1.6, 'opacity=".7"') + circle(x + 14, y - 58, 4, '#fff', 'opacity=".5"') + circle(x + 26, y - 58, 4, '#fff', 'opacity=".5"') : ''
    return skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.25)) + celestial(c, k.kind, c.r(40, 280), c.r(30, 60), c.r(14, 22)) + clouds(c, k.cloudCount, 15, 70, lighten(c.p.mid, 0.4)) +
      waves(c, { ...o, layers: 2 }, 118, sea(c), mix(sea(c), c.p.bg, 0.3)) + xform(x, y, c.r(1, 1.6), c.r(-10, 6), whale) + spout + (c.detail >= 1 ? waves(c, { ...o, layers: 3 }, 138, mix(c.p.mid, c.p.bg, 0.4), darken(c.p.bg, 0.3)) : '')
  },
  // 5 海盜船剪影
  (c, _k, o) => {
    const dark = darken(c.p.bg, 0.55)
    return skyBg(c, darken(c.p.bg, 0.2), mix(c.p.mid, c.p.accent, 0.3)) + celestial(c, 'moon', c.r(60, 260), c.r(30, 60), c.r(18, 28)) + clouds(c, o.life, 15, 70, darken(c.p.mid, 0.2), 0.4) +
      waves(c, o, 130, mix(c.p.mid, c.p.bg, 0.4), dark) + boat(c, 'pirate', c.r(110, 210), 140, c.r(1.8, 2.6), dark) +
      (c.detail >= 3 ? line(`M${n(c.r(80, 120))} 120l30 -24M${n(c.r(200, 240))} 116l-26 -20`, dark, 1) : '') + (c.detail >= 1 ? waves(c, { ...o, layers: 2 }, 152, dark, darken(c.p.bg, 0.7)) : '')
  },
  // 6 珊瑚礁
  (c, _k, o) => deep(c, mix(c.p.mid, '#8ce', 0.35), darken(c.p.bg, 0.2)) + rect(0, 150, 320, 40, darken(c.p.mid, 0.5)) +
    times(Math.min(c.ri(3, 7), c.detail * 2 + 1), () => {
      const x = c.r(10, 310)
      const col = c.choice([c.p.accent, c.p2.a, c.p2.b, c.p2.c])
      const h = c.r(22, 50)
      return line(`M${n(x)} 160V${n(160 - h)}M${n(x)} ${n(160 - h * 0.5)}l${n(c.r(-14, -6))} ${n(-h * 0.3)}M${n(x)} ${n(160 - h * 0.6)}l${n(c.r(6, 14))} ${n(-h * 0.3)}`, col, 4) + circle(x, 160 - h, 4, col)
    }) + times(Math.min(o.life + 1, c.detail * 2), () => fish(c.r(20, 300), c.r(30, 130), c.r(0.8, 1.8), c.choice([c.p2.a, c.p.accent, c.p2.b]), c.chance(0.5) ? 1 : -1)) + bubbles(c, o.bubbles, 20, 150) +
    (c.detail >= 2 ? polygon([[c.r(60, 140), 0], [c.r(60, 140) + 16, 0], [c.r(180, 280), 170], [c.r(120, 200), 170]], '#fff', 'opacity=".07"') : ''),
  // 7 冰山
  (c, k, o) => {
    const x = c.r(110, 210)
    const wy = c.r(108, 122)
    const top = polygon([[x - 70, wy], [x - 40, wy - 26], [x - 22, wy - 58], [x - 8, wy - 40], [x + 14, wy - 70], [x + 36, wy - 36], [x + 70, wy]], '#e6f0f8') +
      (c.detail >= 2 ? polygon([[x + 14, wy - 70], [x + 36, wy - 36], [x + 70, wy], [x + 20, wy]], '#b9cfe0') : '')
    const under = polygon([[x - 70, wy], [x + 70, wy], [x + 40, wy + 50], [x - 10, wy + 62], [x - 50, wy + 36]], '#b9dcef', 'opacity=".45"')
    return skyBg(c, mix(c.p.bg, '#8fa3b8', 0.25), mix('#cfdbe8', c.p.mid, 0.25)) + celestial(c, k.kind, c.r(40, 280), c.r(30, 55), c.r(14, 22)) + clouds(c, k.cloudCount, 15, 70, '#fff', 0.5) +
      waves(c, { ...o, layers: 1 }, wy, mix(c.p.mid, '#8cd', 0.2), c.p.bg) + under + top + waves(c, o, wy + 18, mix(sea(c), '#8cd', 0.2), darken(c.p.bg, 0.3))
  },
]

export const ocean: MotifFn = (c) => {
  const k = common(c, undefined, false)
  const o: Opts = {
    layers: c.ri(3, 6), wl: c.r(24, 64), amp: c.r(2, 8), boat: c.choice(['sail', 'steam', 'pirate'] as Boat[]),
    boats: c.ri(1, 3), life: c.ri(0, 4), bubbles: c.ri(0, 20),
  }
  c.sig('layers', o.layers)
  c.sig('wavelength', sigBucket(o.wl, 10))
  c.sig('amplitude', sigBucket(o.amp, 2))
  c.sig('boat', o.boat)
  c.sig('boats', o.boats)
  c.sig('life', o.life)
  c.sig('bubbles', sigBucket(o.bubbles, 5))
  return scenes[c.variant](c, k, o)
}
