import { celestial, clouds, common, farRidges, pine, sigBucket, skyBg } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, place, polygon, rect, times, xform } from '../util.ts'

type Kind = 'sports' | 'pickup' | 'retro' | 'truck'
type Side = 'cactus' | 'lamp' | 'tree'
interface Opts { kind: Kind; count: number; stripes: number; bend: number; speed: number; side: Side }
type K = ReturnType<typeof common>
type Scene = (c: DrawCtx, k: K, o: Opts) => string

const bodyCol = (c: DrawCtx, i = 0) => c.choice([c.p.accent, c.p2.a, c.p2.b, c.p2.c, '#d8dde3'].slice(i % 2 ? 1 : 0))
const wheel = (x: number, y: number, r: number) => circle(x, y, r, '#15181d') + circle(x, y, r * 0.45, '#9aa4b0')

// 朝右、輪胎底在 y = 0 的側視車（局部座標）
function carSide(c: DrawCtx, kind: Kind, col: string): string {
  const glass = lighten(c.p.mid, 0.55)
  let s = ''
  if (kind === 'sports') {
    s += polygon([[-34, -4], [-34, -12], [-12, -15], [-4, -24], [14, -24], [24, -14], [36, -11], [36, -4]], col) + polygon([[-2, -15], [3, -22], [12, -22], [19, -15]], glass)
  } else if (kind === 'pickup') {
    s += polygon([[-38, -4], [-38, -16], [-10, -16], [-10, -26], [12, -26], [20, -16], [36, -14], [36, -4]], col) + polygon([[-8, -16], [-8, -24], [11, -24], [17, -16]], glass) + rect(-38, -16, 26, 3, darken(col, 0.3))
  } else if (kind === 'retro') {
    s += path('M-36 -4Q-36 -14 -26 -15Q-18 -28 0 -28Q16 -28 22 -15Q36 -14 36 -4z', col) + path('M-14 -15Q-10 -24 0 -24Q10 -24 14 -15z', glass)
  } else {
    s += rect(-40, -32, 52, 28, darken(col, 0.15)) + polygon([[12, -4], [12, -30], [30, -30], [38, -16], [38, -4]], col) + polygon([[16, -28], [28, -28], [34, -17], [16, -17]], glass)
  }
  s += wheel(-20, -4, 5.5) + wheel(kind === 'truck' ? 28 : 20, -4, 5.5)
  if (c.detail >= 2) s += rect(34, -9, 3, 3, c.p2.a) + rect(-37, -9, 3, 3, '#e22')
  if (c.detail >= 4) s += rect(-30, -11, 58, 1.4, lighten(col, 0.4))
  return s
}
const carRear = (c: DrawCtx, col: string) =>
  rect(-22, -16, 44, 14, col, 'rx="3"') + polygon([[-16, -16], [-12, -27], [12, -27], [16, -16]], darken(col, 0.15)) + polygon([[-12, -17], [-9, -25], [9, -25], [12, -17]], lighten(c.p.mid, 0.5)) +
  rect(-20, -12, 8, 4, c.p2.a) + rect(12, -12, 8, 4, c.p2.a) + rect(-22, -4, 8, 4, '#111') + rect(14, -4, 8, 4, '#111')
const cars = (c: DrawCtx, o: Opts, y0: number, y1: number, sMin: number, sMax: number) =>
  times(Math.min(o.count, c.detail === 0 ? 1 : 3), (i) => place(c.r(60, 260), c.r(y0, y1) - i * 4, c.r(sMin, sMax), carSide(c, o.kind, bodyCol(c, i)), c.chance(0.5) ? 1 : -1))
const speed = (c: DrawCtx, count: number, y0: number, y1: number) =>
  c.detail >= 2 ? times(count, () => line(`M${n(c.r(0, 300))} ${n(c.r(y0, y1))}h${n(c.r(20, 70))}`, '#fff', 1, 'opacity=".4"')) : ''
const roadside = (c: DrawCtx, side: Side, x: number, y: number, s: number): string => {
  if (c.detail < 2) return ''
  if (side === 'cactus') return rect(x - 2 * s, y - 22 * s, 4 * s, 22 * s, '#3c7a4a') + rect(x - 8 * s, y - 15 * s, 3 * s, 8 * s, '#3c7a4a') + rect(x + 5 * s, y - 17 * s, 3 * s, 8 * s, '#3c7a4a')
  if (side === 'lamp') return line(`M${n(x)} ${n(y)}v${n(-34 * s)}h${n(8 * s)}`, '#111', 1.6 * s) + circle(x + 8 * s, y - 33 * s, 2.6 * s, c.p2.a)
  return pine(x, y, 30 * s, darken(c.p.mid, 0.4), 2)
}
const sides = (c: DrawCtx, o: Opts, y: number, count: number) => times(Math.min(count, c.detail * 2), () => roadside(c, o.side, c.r(10, 310), y + c.r(-3, 6), c.r(0.7, 1.3)))
const asphalt = (c: DrawCtx) => darken(c.p.bg, 0.55)
// 以消失點為中心的透視道路
const perspRoad = (c: DrawCtx, o: Opts, vx: number, vy: number, wBottom: number): string => {
  const bx = vx + o.bend * 30
  return polygon([[vx - 3, vy], [vx + 3, vy], [bx + wBottom, 190], [bx - wBottom, 190]], asphalt(c)) +
    (c.detail >= 2 ? times(5, (i) => { const t = (i + 1) / 6; const y = vy + (190 - vy) * t * t; const x = vx + (bx - vx) * t * t; return rect(x - 1 - 3 * t * t, y, 2 + 6 * t * t, 3 + 9 * t * t, '#e8e0b0') }) : '')
}

const scenes: Scene[] = [
  // 0 復古夕陽公路
  (c, k, o) => {
    const sx = c.r(120, 200)
    const sy = c.r(80, 100)
    const r = c.r(34, 48)
    const stripes = times(Math.min(o.stripes, c.detail + 1), (i) => rect(sx - r, sy + r * 0.1 + i * (r * 0.17), r * 2, 2 + i * 0.7, c.p.bg))
    return skyBg(c, darken(c.p.bg, 0.2), mix(c.p.mid, c.p2.a, 0.4)) + circle(sx, sy, r, c.choice([c.p.accent, c.p2.a])) + stripes + farRidges(c, k.far, 118, 18, c.p.mid, c.p.bg) +
      rect(0, 118, 320, 72, darken(c.p.bg, 0.4)) + (c.detail >= 2 ? times(8, (i) => line(`M${i * 46 - 20} 190L${n(sx + (i - 3.5) * 8)} 118`, c.p2.c, 1, 'opacity=".4"')) : '') +
      perspRoad(c, o, sx, 118, 90) + place(sx + o.bend * 12, 172, c.r(1.2, 1.6), carRear(c, bodyCol(c)))
  },
  // 1 尾視追逐
  (c, k, o) => skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.3)) + celestial(c, k.kind, c.r(40, 280), c.r(30, 50), c.r(12, 20)) + farRidges(c, k.far, 100, 20, c.p.mid, c.p.bg) +
    rect(0, 100, 320, 90, darken(c.p.mid, 0.4)) + perspRoad(c, o, c.r(150, 170), 100, 130) + sides(c, o, 108, 6) +
    place(c.r(150, 175) + o.bend * 12, 168, c.r(2.2, 3), carRear(c, bodyCol(c))) + speed(c, o.speed, 105, 185),
  // 2 側視漂移
  (c, k, o) => skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.35)) + clouds(c, k.cloudCount, 15, 70, lighten(c.p.mid, 0.4)) + farRidges(c, k.far, 120, 22, c.p.mid, c.p.bg) +
    rect(0, 142, 320, 48, asphalt(c)) + (c.detail >= 2 ? rect(0, 164, 320, 3, '#e8e0b0', 'opacity=".5"') : '') +
    (c.detail >= 2 ? times(5, (i) => circle(70 - i * 22, 140 - i * 2, 8 + i * 3, '#fff', 'opacity=".28"')) : '') +
    xform(c.r(150, 210), 152, c.r(1.8, 2.4), c.r(-6, 6), carSide(c, o.kind, bodyCol(c))) + speed(c, o.speed, 60, 135) + sides(c, o, 142, 5),
  // 3 賽道彎
  (c, _k, o) => {
    const cx = 160
    const cy = 92
    const rx = c.r(90, 120)
    const ry = c.r(46, 62)
    const track = `M${n(cx - rx)} ${n(cy)}Q${n(cx - rx)} ${n(cy - ry * 1.6)} ${n(cx)} ${n(cy - ry)}T${n(cx + rx)} ${n(cy)}Q${n(cx + rx)} ${n(cy + ry * 1.7)} ${n(cx)} ${n(cy + ry)}T${n(cx - rx)} ${n(cy)}z`
    return rect(0, 0, 320, 180, mix(c.p.mid, '#3c7a4a', 0.5)) + path(track, 'none', `stroke="${asphalt(c)}" stroke-width="22" stroke-linejoin="round"`) +
      (c.detail >= 2 ? path(track, 'none', `stroke="#fff" stroke-width="1.4" stroke-dasharray="6 6" opacity=".7"`) : '') +
      times(Math.min(o.count, 3), (i) => { const a = c.r(0, Math.PI * 2); return xform(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 1, (a * 180) / Math.PI + 90, rect(-6, -3, 12, 6, bodyCol(c, i), 'rx="2"')) }) +
      sides(c, { ...o, side: 'tree' }, 170, 6)
  },
  // 4 沙漠公路
  (c, k, o) => skyBg(c, c.p.bg, mix(c.p.accent, '#ffd8a0', 0.4)) + celestial(c, 'sun', c.r(50, 270), c.r(50, 80), c.r(18, 28)) + farRidges(c, k.far, 120, 14, mix(c.p.mid, c.p.accent, 0.3), darken(c.p.accent, 0.5)) +
    rect(0, 120, 320, 70, mix(c.p.accent, '#c8964a', 0.5)) + path(`M-10 190V150Q80 ${n(c.r(118, 134))} 170 140T330 ${n(c.r(135, 150))}V190z`, darken(mix(c.p.accent, '#c8964a', 0.5), 0.15)) +
    rect(0, 150, 320, 26, asphalt(c)) + (c.detail >= 2 ? rect(0, 162, 320, 2, '#e8e0b0') : '') + sides(c, { ...o, side: 'cactus' }, 146, 5) +
    cars(c, o, 166, 172, 1.1, 1.6) + speed(c, o.speed, 150, 178),
  // 5 城市夜行
  (c, _k, o) => {
    const sky = skyBg(c, darken(c.p.bg, 0.3), mix(c.p.mid, c.p2.c, 0.3))
    const city = times(Math.min(c.ri(8, 14), c.detail * 3 + 2), (i) => { const h = c.r(25, 80); return rect(i * 28 - 6, 120 - h, c.r(18, 30), h + 2, darken(c.p.mid, 0.45)) })
    const lights = c.detail >= 2 ? times(c.detail * 6, () => rect(c.r(0, 320), c.r(50, 115), 2.4, 3, c.chance(0.3) ? c.p2.a : c.p.accent)) : ''
    const x = c.r(130, 190)
    return sky + city + lights + rect(0, 120, 320, 70, asphalt(c)) + (c.detail >= 2 ? polygon([[x + 20, 150], [x + c.r(90, 140), 128], [x + c.r(90, 140), 175]], c.p2.a, 'opacity=".25"') : '') +
      cars(c, { ...o, count: Math.max(1, o.count - 1) }, 160, 170, 1.6, 2.3) + sides(c, { ...o, side: 'lamp' }, 122, 4)
  },
  // 6 山路
  (c, k, o) => {
    const peak = c.r(100, 220)
    const mount = polygon([[-20, 190], [peak - 20, 28], [peak + 8, 20], [340, 190]], darken(c.p.mid, 0.3))
    let zig = `M${n(peak)} 40`
    for (let i = 1; i <= 5; i++) zig += `L${n(peak + (i % 2 ? c.r(40, 70) : -c.r(40, 70)))} ${40 + i * 27}`
    return skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.3)) + celestial(c, k.kind, c.r(30, 290), c.r(25, 45), c.r(12, 20)) + clouds(c, k.cloudCount, 20, 70, lighten(c.p.mid, 0.4)) + farRidges(c, k.far, 150, 22, c.p.mid, c.p.bg) +
      mount + path(zig, 'none', `stroke="${asphalt(c)}" stroke-width="7" stroke-linejoin="round"`) + (c.detail >= 3 ? polygon([[peak - 8, 28], [peak + 8, 20], [peak + 22, 48], [peak - 18, 50]], '#eef4f9') : '') +
      xform(peak + c.r(-30, 30), c.r(90, 140), 0.45, c.r(-20, 20), carSide(c, o.kind, bodyCol(c))) + sides(c, { ...o, side: 'tree' }, 180, 6)
  },
  // 7 跳台飛躍
  (c, k, o) => {
    const rx = c.r(70, 120)
    return skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.4)) + celestial(c, k.kind === 'none' ? 'sun' : k.kind, c.r(200, 290), c.r(30, 55), c.r(16, 24)) + clouds(c, k.cloudCount, 15, 60, lighten(c.p.mid, 0.45)) +
      rect(0, 150, 320, 40, asphalt(c)) + polygon([[rx - 40, 150], [rx + 10, 150], [rx + 10, 128]], darken(c.p.mid, 0.2)) + ellipse(rx + c.r(110, 150), 156, 30, 4, '#000', 'opacity=".3"') +
      xform(rx + c.r(70, 120), c.r(60, 95), c.r(1.5, 2), c.r(-30, -12), carSide(c, o.kind, bodyCol(c))) + speed(c, o.speed, 60, 150) + (c.detail >= 2 ? circle(rx, 148, 6, '#fff', 'opacity=".3"') + circle(rx - 12, 150, 8, '#fff', 'opacity=".2"') : '')
  },
]

export const car: MotifFn = (c) => {
  const k = common(c)
  const o: Opts = {
    kind: c.choice(['sports', 'pickup', 'retro', 'truck'] as Kind[]), count: c.ri(1, 3), stripes: c.ri(0, 5),
    bend: c.r(-1, 1), speed: c.ri(0, 8), side: c.choice(['cactus', 'lamp', 'tree'] as Side[]),
  }
  c.sig('kind', o.kind)
  c.sig('count', o.count)
  c.sig('stripes', o.stripes)
  c.sig('bend', sigBucket(o.bend, 0.5))
  c.sig('speedLines', sigBucket(o.speed, 2))
  c.sig('roadside', o.side)
  return scenes[c.variant](c, k, o)
}
