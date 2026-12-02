import { celestial, clouds, sigBucket, skyBg } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, place, polygon, rect, times, xform } from '../util.ts'

type Back = 'volcano' | 'clouds' | 'moon'
interface Opts { segs: number; curv: number; wing: number; horns: number; fire: boolean; back: Back; hoard: number }
type Scene = (c: DrawCtx, o: Opts) => string

const skin = (c: DrawCtx) => mix(c.p.mid, c.p2.c, 0.35)
const GOLD = '#e0a431'

function backdrop(c: DrawCtx, o: Opts): string {
  if (o.back === 'volcano') {
    const x = c.r(80, 240)
    return skyBg(c, darken(c.p.bg, 0.2), mix(c.p.mid, c.p2.a, 0.35)) + polygon([[x - 90, 190], [x - 18, 90], [x + 18, 90], [x + 90, 190]], darken(c.p.bg, 0.5)) +
      (c.detail >= 2 ? polygon([[x - 18, 90], [x + 18, 90], [x + 8, 120], [x - 10, 112]], c.p2.a) + ellipse(x, 80, 34, 14, '#000', 'opacity=".25"') : '')
  }
  if (o.back === 'moon') return skyBg(c, darken(c.p.bg, 0.3), mix(c.p.mid, c.p.bg, 0.4)) + celestial(c, 'moon', c.r(50, 270), c.r(35, 60), c.r(20, 32))
  return skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.35)) + clouds(c, 4, 120, 170, lighten(c.p.mid, 0.5), 0.5) + clouds(c, 2, 20, 70, lighten(c.p.mid, 0.4), 0.35)
}

function serpent(c: DrawCtx, pts: [number, number][], r0: number, r1: number, fill: string): string {
  const total = c.detail === 0 ? Math.min(6, pts.length) : pts.length
  const step = Math.max(1, Math.floor(pts.length / total))
  let s = ''
  for (let i = 0; i < pts.length; i += step) {
    const t = i / (pts.length - 1)
    const r = r0 + (r1 - r0) * t
    s += circle(pts[i][0], pts[i][1], r, i % 2 ? darken(fill, 0.1) : fill)
    if (c.detail >= 3 && i % 2 === 0) s += circle(pts[i][0], pts[i][1] - r * 0.2, r * 0.45, lighten(fill, 0.2), 'opacity=".5"')
  }
  return s
}
function curve(c: DrawCtx, o: Opts, x0: number, y0: number, x1: number, y1: number, wave: number): [number, number][] {
  const phase = c.r(0, 3)
  return Array.from({ length: o.segs }, (_, i) => {
    const t = i / (o.segs - 1)
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI * 2 * o.curv + phase) * wave] as [number, number]
  })
}
function wing(c: DrawCtx, s: number, fill: string): string {
  const pts: [number, number][] = [[0, 0], [-s * 0.2, -s * 0.9], [s * 0.35, -s * 0.6], [s * 0.7, -s * 0.8], [s * 0.6, -s * 0.2], [s * 0.95, 0], [s * 0.5, s * 0.1], [s * 0.2, s * 0.35]]
  return polygon(pts, fill) + (c.detail >= 2 ? line(`M0 0L${n(s * 0.35)} ${n(-s * 0.6)}M0 0L${n(s * 0.6)} ${n(-s * 0.2)}`, darken(fill, 0.4), 1.2) : '')
}
function head(c: DrawCtx, o: Opts, x: number, y: number, s: number, rot: number, fire = o.fire): string {
  const fill = skin(c)
  let inner = polygon([[-18, -10], [8, -14], [32, -4], [34, 4], [6, 12], [-16, 14]], fill) + polygon([[8, 4], [32, 4], [26, 10], [8, 10]], lighten(fill, 0.2))
  inner += circle(2, -4, 3, c.p.accent) + circle(2.6, -4, 1.2, '#111')
  if (c.detail >= 1) inner += times(Math.min(o.horns, 4), (i) => polygon([[-12 + i * 4, -9], [-30 + i * 2, -24 - i * 3], [-6 + i * 4, -11]], lighten(fill, 0.35)))
  if (c.detail >= 3) inner += polygon([[26, 5], [28, 9], [30, 5]], '#fff') + polygon([[18, 6], [20, 10], [22, 6]], '#fff')
  if (fire && c.detail >= 1) inner += polygon([[34, 2], [80, -16], [66, 4], [84, 18], [34, 8]], c.p2.a, 'opacity=".95"') + (c.detail >= 2 ? polygon([[34, 3], [60, -4], [52, 4], [62, 10], [34, 7]], '#fff1b8') : '')
  return xform(x, y, s, rot, inner)
}
const hoardPile = (c: DrawCtx, x: number, y: number, w: number, k: number) =>
  ellipse(x, y, w, w * 0.22, darken(GOLD, 0.2)) + (c.detail >= 2 ? times(Math.min(8 + k * 6, c.detail * 8), () => circle(x + c.r(-w * 0.9, w * 0.9), y + c.r(-w * 0.25, w * 0.1), c.r(2, 4), c.chance(0.2) ? c.choice([c.p2.a, c.p2.b, '#fff']) : GOLD)) : '')

const scenes: Scene[] = [
  // 0 盤旋長龍
  (c, o) => {
    const pts = curve(c, o, c.r(30, 70), c.r(130, 150), c.r(230, 270), c.r(50, 80), c.r(18, 30))
    const last = pts[pts.length - 1]
    return backdrop(c, o) + serpent(c, pts, 5, 15, skin(c)) + (c.detail >= 1 ? xform(pts[Math.floor(o.segs / 2)][0], pts[Math.floor(o.segs / 2)][1] - 6, 0.9, 0, wing(c, o.wing, darken(skin(c), 0.2))) : '') +
      head(c, o, last[0] + 6, last[1], c.r(0.9, 1.3), c.r(-25, 5)) + (c.detail >= 2 ? polygon([[pts[0][0], pts[0][1]], [pts[0][0] - 24, pts[0][1] + 10], [pts[0][0] - 8, pts[0][1] + 16]], darken(skin(c), 0.2)) : '')
  },
  // 1 展翅正面
  (c, o) => {
    const cx = c.r(150, 170)
    return backdrop(c, o) + place(cx, 90, 1.2, wing(c, o.wing * 1.6, darken(skin(c), 0.25)), 1) + place(cx, 90, 1.2, wing(c, o.wing * 1.6, darken(skin(c), 0.25)), -1) +
      ellipse(cx, 110, 24, 44, skin(c)) + ellipse(cx, 120, 12, 30, lighten(skin(c), 0.2)) + ellipse(cx, 62, 20, 24, skin(c)) +
      polygon([[cx - 10, 50], [cx - 28, 30], [cx - 4, 44]], lighten(skin(c), 0.3)) + polygon([[cx + 10, 50], [cx + 28, 30], [cx + 4, 44]], lighten(skin(c), 0.3)) +
      circle(cx - 8, 58, 3.2, c.p.accent) + circle(cx + 8, 58, 3.2, c.p.accent) + (o.fire && c.detail >= 1 ? polygon([[cx - 8, 76], [cx, 112], [cx + 8, 76]], c.p2.a, 'opacity=".9"') : '')
  },
  // 2 噴火剪影
  (c, o) => {
    const x = c.r(220, 270)
    const dark = darken(c.p.bg, 0.55)
    return backdrop(c, o) + polygon([[x - 90, 190], [x - 70, 140], [x, 120], [330, 120], [330, 190]], dark) +
      xform(x - 10, 106, c.r(1.6, 2.2), c.r(-12, 4), ellipse(0, 0, 14, 8, dark) + polygon([[-8, 0], [-34, 10], [-20, 2]], dark) + polygon([[-4, -4], [-16, -26], [6, -8]], dark)) +
      head(c, { ...o, fire: true }, x - 36, 82, c.r(1.4, 1.9), c.r(150, 175)) + (c.detail >= 3 ? times(4, () => circle(c.r(30, 180), c.r(60, 120), c.r(1, 2.2), c.p2.a)) : '')
  },
  // 3 龍首特寫
  (c, o) => backdrop(c, o) + head(c, o, c.r(110, 150), c.r(80, 100), c.r(3.2, 4.2), c.r(-12, 8)) + (c.detail >= 2 ? times(c.ri(3, 6), () => circle(c.r(0, 320), c.r(0, 180), c.r(0.8, 1.8), c.p2.a, 'opacity=".7"')) : ''),
  // 4 雙龍
  (c, o) => {
    const a = curve(c, { ...o, segs: Math.max(6, o.segs - 3) }, 20, 120, 150, 50, 16)
    const b = curve(c, { ...o, segs: Math.max(6, o.segs - 3) }, 300, 130, 170, 60, 16)
    return backdrop(c, o) + serpent(c, a, 4, 10, skin(c)) + serpent(c, b, 4, 10, mix(skin(c), c.p2.b, 0.4)) +
      head(c, o, a[a.length - 1][0] + 4, a[a.length - 1][1], 0.8, c.r(-20, 10)) + head(c, { ...o, fire: false }, b[b.length - 1][0] - 4, b[b.length - 1][1], 0.8, c.r(160, 200)) +
      (c.detail >= 1 ? xform(a[3][0], a[3][1] - 6, 0.6, 0, wing(c, o.wing * 0.7, darken(skin(c), 0.2))) : '')
  },
  // 5 龍與騎士
  (c, o) => {
    const kx = c.r(40, 90)
    const knight = rect(kx - 4, 138, 8, 22, '#cfd8e3') + circle(kx, 134, 5, '#cfd8e3') + line(`M${n(kx + 6)} 140l12 -26`, '#fff', 1.8) + (c.detail >= 2 ? circle(kx - 8, 148, 6, c.p.accent) : '') + rect(kx - 4, 160, 3, 10, '#aab') + rect(kx + 1, 160, 3, 10, '#aab')
    return backdrop(c, o) + rect(0, 166, 320, 24, darken(c.p.bg, 0.5)) + head(c, o, c.r(190, 240), c.r(60, 90), c.r(2.4, 3.2), c.r(160, 190)) + knight +
      (c.detail >= 1 ? xform(c.r(230, 280), 60, 1, 0, wing(c, o.wing * 1.3, darken(skin(c), 0.25))) : '')
  },
  // 6 龍巢寶藏
  (c, o) => {
    const arch = path('M0 190V80Q0 14 160 14T320 80V190z', darken(c.p.bg, 0.55)) + path('M30 190V90Q30 40 160 40T290 90V190z', darken(c.p.bg, 0.75))
    return rect(0, 0, 320, 180, darken(c.p.bg, 0.3)) + arch + (c.detail >= 2 ? ellipse(160, 150, 120, 30, c.p2.a, 'opacity=".14"') : '') + hoardPile(c, c.r(110, 210), 165, c.r(60, 110), o.hoard) +
      (c.detail >= 1 ? head(c, o, c.r(110, 200), c.r(80, 100), c.r(1.6, 2.2), c.r(-10, 10), false) : circle(160, 90, 14, c.p.accent)) + (o.hoard > 1 ? hoardPile(c, c.r(40, 90), 172, 36, 1) : '')
  },
  // 7 東方長龍
  (c, o) => {
    const pts = curve(c, { ...o, segs: o.segs + 3 }, -10, c.r(70, 110), 270, c.r(60, 100), c.r(26, 40))
    const last = pts[pts.length - 1]
    return backdrop(c, { ...o, back: o.back === 'volcano' ? 'clouds' : o.back }) + serpent(c, pts, 6, 12, mix(skin(c), c.p2.a, 0.25)) +
      (c.detail >= 2 ? times(Math.floor(pts.length / 3), (i) => polygon([[pts[i * 3][0], pts[i * 3][1] - 8], [pts[i * 3][0] + 4, pts[i * 3][1] - 18], [pts[i * 3][0] + 8, pts[i * 3][1] - 8]], c.p.accent)) : '') +
      head(c, { ...o, fire: false }, last[0] + 4, last[1], 1.4, c.r(-15, 15)) + (c.detail >= 1 ? line(`M${n(last[0] + 26)} ${n(last[1])}q20 -10 30 6M${n(last[0] + 26)} ${n(last[1] + 4)}q18 10 28 -2`, c.p2.a, 1.4) + circle(last[0] + 64, last[1] + 2, 6, '#fff', 'opacity=".85"') : '')
  },
]

export const dragon: MotifFn = (c) => {
  const o: Opts = {
    segs: c.ri(8, 16), curv: c.r(0.6, 1.6), wing: c.r(30, 70), horns: c.ri(0, 4), fire: c.chance(0.5),
    back: c.choice(['volcano', 'clouds', 'moon'] as Back[]), hoard: c.ri(0, 3),
  }
  c.sig('scene', c.variant)
  c.sig('segments', o.segs)
  c.sig('curvature', sigBucket(o.curv, 0.4))
  c.sig('wingSize', sigBucket(o.wing, 20))
  c.sig('horns', o.horns)
  c.sig('fire', o.fire)
  c.sig('back', o.back)
  c.sig('hoard', o.hoard)
  return scenes[c.variant](c, o)
}
