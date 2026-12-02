import { sigBucket, skyBg } from '../kit.ts'
import type { Detail, DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, polygon, rect, stars, times, xform } from '../util.ts'

type Wing = 'swept' | 'straight' | 'delta'
interface Opts { len: number; wing: Wing; engines: number; ships: number; planet: number; ring: boolean; nebula: number }
type Scene = (c: DrawCtx, o: Opts) => string

// 朝右、置中的艦體（局部座標）
function shipLocal(c: DrawCtx, o: Opts, len = o.len): string {
  const { p, p2, detail: d } = c
  const h = len * 0.12
  const hullCol = lighten(p.mid, 0.35)
  const wingCol = darken(lighten(p.mid, 0.2), 0.12)
  const wingPts: Record<Wing, [number, number][]> = {
    swept: [[len / 8, -h], [-len * 0.3, -h * 3.4], [-len * 0.46, -h * 3.4], [-len * 0.22, -h]],
    straight: [[len / 10, -h], [len / 10, -h * 3], [-len * 0.3, -h * 3], [-len * 0.3, -h]],
    delta: [[len / 5, -h], [-len * 0.45, -h * 3.2], [-len * 0.45, -h]],
  }
  const pts = wingPts[o.wing]
  let s = ''
  if (d >= 1) {
    s += polygon(pts, wingCol) + polygon(pts.map(([x, y]) => [x, -y] as [number, number]), wingCol)
  }
  for (let i = 0; i < o.engines; i++) {
    const y = (i - (o.engines - 1) / 2) * h * 1.2
    s += rect(-len / 2 - 3, y - h * 0.4, 7, h * 0.8, darken(hullCol, 0.35))
    if (d >= 1) s += polygon([[-len / 2 - 3, y - h * 0.3], [-len / 2 - 3 - len * c.r(0.12, 0.3), y], [-len / 2 - 3, y + h * 0.3]], p2.a, 'opacity=".9"')
  }
  s += polygon([[len / 2, 0], [len / 6, -h], [-len / 2, -h * 0.85], [-len / 2, h * 0.85], [len / 6, h]], hullCol)
  if (d >= 2) s += ellipse(len / 4, 0, len * 0.08, h * 0.4, p.accent)
  if (d >= 3) {
    s += rect(-len / 2, -h * 0.2, len * 0.6, h * 0.4, p2.b, 'opacity=".7"')
    s += circle(-len * 0.4, -h * 3.2, 1.6, p2.a) + circle(-len * 0.4, h * 3.2, 1.6, p2.a)
  }
  if (d >= 4) s += line(`M${n(-len * 0.1)} ${n(-h)}V${n(h)}M${n(-len * 0.25)} ${n(-h * 0.85)}V${n(h * 0.85)}`, darken(hullCol, 0.4), 0.8)
  return s
}

const bg = (c: DrawCtx) => skyBg(c, darken(c.p.bg, 0.45), mix(c.p.bg, c.p.mid, 0.45))
const field = (c: DrawCtx, count: number) => (c.detail >= 2 ? stars(c.fine, count, '#fff', 180) : '')
const nebulae = (c: DrawCtx, count: number) =>
  c.detail >= 2
    ? times(count, () => ellipse(c.r(0, 320), c.r(10, 170), c.r(40, 95), c.r(15, 42), c.choice([c.p2.a, c.p2.b, c.p2.c]), `opacity="${n(c.r(0.12, 0.26))}"`))
    : ''
function planet(c: DrawCtx, x: number, y: number, r: number, ring: boolean): string {
  const col = lighten(c.p.mid, 0.18)
  let s = c.detail >= 2 ? circle(x, y, r * 1.12, c.p2.c, 'opacity=".18"') : ''
  s += circle(x, y, r, col)
  if (c.detail >= 2) s += circle(x + r * 0.3, y - r * 0.1, r * 0.78, mix(col, c.p2.a, 0.35), 'opacity=".55"')
  if (c.detail >= 3) s += times(3, (i) => rect(x - r * 0.9, y - r * 0.5 + i * r * 0.4, r * 1.8, r * 0.1, darken(col, 0.2), 'opacity=".25"'))
  if (ring) s += ellipse(x, y, r * 1.7, r * 0.3, 'none', `stroke="${c.p.accent}" stroke-width="${n(Math.max(2, r / 9))}" opacity=".8" transform="rotate(-18 ${n(x)} ${n(y)})"`)
  return s
}
const ship = (c: DrawCtx, o: Opts, x: number, y: number, s: number, rot: number, len?: number) =>
  xform(x, y, s, rot, shipLocal(c, o, len))
const burst = (c: DrawCtx, x: number, y: number, r: number) => {
  const pts: [number, number][] = []
  const spikes = c.ri(8, 13)
  for (let i = 0; i < spikes * 2; i++) {
    const a = (Math.PI * i) / spikes
    const rr = i % 2 ? r * 0.5 : r * c.r(0.8, 1.2)
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr])
  }
  return polygon(pts, c.p2.a) + polygon(pts.map(([px, py]) => [x + (px - x) * 0.55, y + (py - y) * 0.55] as [number, number]), '#fff6d8')
}

const scenes: Scene[] = [
  // 0 單艦斜飛
  (c, o) => bg(c) + nebulae(c, o.nebula) + field(c, 40) + (o.planet > 0 ? planet(c, c.r(30, 90), c.r(30, 70), o.planet * 0.6, o.ring) : '') +
    ship(c, o, c.r(150, 190), c.r(80, 105), c.r(1.3, 1.9), c.r(-28, -8)),
  // 1 艦隊編隊
  (c, o) => {
    const dir = c.chance(0.5) ? 1 : -1
    const lead = ship(c, o, 160, 90, 1.5, 0)
    const lite = { ...c, detail: Math.min(c.detail, 2) as Detail }
    const wingmen = times(Math.min(Math.max(1, o.ships - 1), [1, 2, 3, 4, 4][c.detail]), (i) => {
      const k = Math.floor(i / 2) + 1
      const side = i % 2 ? 1 : -1
      return xform(160 - k * c.r(28, 40), 90 + side * k * c.r(14, 22), 0.8, 0, shipLocal(lite, o, o.len * 0.8))
    })
    return bg(c) + nebulae(c, o.nebula) + field(c, 45) + (o.planet > 0 ? planet(c, 270, 150, o.planet, o.ring) : '') +
      `<g transform="translate(${dir < 0 ? 320 : 0} 0) scale(${dir} 1)">${wingmen}${lead}</g>`
  },
  // 2 行星掠過
  (c, o) => {
    const r = Math.max(o.planet, 40) * c.r(1.4, 2.2)
    return bg(c) + field(c, 35) + planet(c, c.r(40, 120), c.r(150, 210), r, o.ring) + nebulae(c, Math.min(o.nebula, 2)) +
      ship(c, o, c.r(200, 250), c.r(50, 85), c.r(0.7, 1.1), c.r(-12, 12))
  },
  // 3 爆炸戰場
  (c, o) => {
    const ex = c.r(120, 200)
    const ey = c.r(60, 110)
    return bg(c) + field(c, 40) + nebulae(c, o.nebula) + burst(c, ex, ey, c.r(22, 38)) +
      ship(c, o, c.r(40, 90), c.r(110, 150), 1, c.r(-40, -10), o.len * 0.9) + ship(c, o, c.r(240, 290), c.r(40, 80), 1, c.r(150, 190), o.len * 0.9) +
      (c.detail >= 2 ? times(c.ri(2, 5), () => line(`M${n(c.r(30, 100))} ${n(c.r(100, 150))}L${n(ex + c.r(-20, 20))} ${n(ey + c.r(-10, 10))}`, c.p2.b, 1.2, 'opacity=".8"')) : '') +
      (c.detail >= 3 ? times(c.ri(6, 12), () => polygon([[ex, ey], [ex + c.r(-70, 70), ey + c.r(-50, 50)], [ex + c.r(-6, 6), ey + c.r(2, 8)]], darken(c.p.mid, 0.2), 'opacity=".8"')) : '')
  },
  // 4 母艦剪影
  (c, o) => {
    const y = c.r(50, 85)
    const dark = darken(c.p.bg, 0.5)
    const hull = polygon([[-20, y], [200, y - 18], [290, y + 4], [340, y + 18], [260, y + 34], [30, y + 40], [-20, y + 28]], dark)
    return bg(c) + nebulae(c, o.nebula) + field(c, 35) + hull +
      (c.detail >= 2 ? times(c.ri(10, 24), () => rect(c.r(0, 300), c.r(y - 6, y + 34), 3, 2, c.p.accent)) : '') +
      (c.detail >= 3 ? rect(120, y - 34, 40, 18, dark) + rect(130, y - 44, 6, 10, dark) : '') +
      times(Math.min(o.ships, 3), (i) => ship(c, o, c.r(60, 270), 130 + i * 14, 0.6, c.r(-10, 10), o.len * 0.7))
  },
  // 5 太空站對接
  (c, o) => {
    const sx = c.r(120, 200)
    const sy = c.r(70, 100)
    const R = c.r(30, 46)
    const station = ellipse(sx, sy, R, R * 0.35, 'none', `stroke="${lighten(c.p.mid, 0.3)}" stroke-width="7"`) +
      rect(sx - 7, sy - R * 0.8, 14, R * 1.6, lighten(c.p.mid, 0.2)) + circle(sx, sy, 10, lighten(c.p.mid, 0.4)) +
      (c.detail >= 2 ? times(4, (i) => rect(sx - R + i * (R / 1.5), sy - 2, 5, 4, c.p.accent)) : '') +
      (c.detail >= 3 ? rect(sx - R * 1.8, sy - 2, R * 0.8, 4, c.p2.c) + rect(sx + R, sy - 2, R * 0.8, 4, c.p2.c) : '')
    return bg(c) + field(c, 40) + nebulae(c, o.nebula) + (o.planet > 0 ? planet(c, c.r(40, 80), c.r(140, 170), o.planet, o.ring) : '') + station +
      ship(c, o, sx + c.r(60, 90), sy + c.r(15, 35), 0.9, c.r(-175, -165))
  },
  // 6 隕石帶
  (c, o) => bg(c) + field(c, 30) + nebulae(c, o.nebula) +
    times(c.detail === 0 ? 3 : c.detail * 6, () => {
      const x = c.r(0, 320)
      const y = c.r(0, 180)
      const r = c.r(5, 18)
      const pts: [number, number][] = Array.from({ length: 7 }, (_, i) => [x + Math.cos(i) * r * c.r(0.7, 1.1), y + Math.sin(i) * r * c.r(0.7, 1.1)])
      return polygon(pts, c.choice([darken(c.p.mid, 0.2), lighten(c.p.mid, 0.1), darken(c.p.bg, 0.1)]))
    }) + ship(c, o, c.r(120, 200), c.r(80, 110), c.r(1, 1.5), c.r(-25, 25)),
  // 7 躍遷隧道
  (c, o) => {
    const cx = c.r(140, 180)
    const cy = c.r(75, 105)
    const rays = c.detail === 0 ? 8 : c.detail * 9
    return bg(c) + times(rays, () => {
      const a = c.r(0, Math.PI * 2)
      const r1 = c.r(14, 60)
      return line(`M${n(cx + Math.cos(a) * r1)} ${n(cy + Math.sin(a) * r1)}L${n(cx + Math.cos(a) * 260)} ${n(cy + Math.sin(a) * 260)}`, c.choice([c.p.accent, c.p2.a, c.p2.b, '#fff']), c.r(0.6, 2), `opacity="${n(c.r(0.3, 0.9))}"`)
    }) + (c.detail >= 2 ? times(3, (i) => circle(cx, cy, 20 + i * 18, 'none', `stroke="${c.p2.c}" stroke-width="1.5" opacity=".35"`)) : '') +
      circle(cx, cy, 12, '#fff', 'opacity=".85"') + ship(c, o, cx, cy, 0.5, c.r(-10, 10), o.len * 0.8)
  },
]

export const spaceship: MotifFn = (c) => {
  const wings: Wing[] = ['swept', 'straight', 'delta']
  const o: Opts = {
    len: c.r(34, 70), wing: c.choice(wings), engines: c.ri(1, 4), ships: c.ri(1, 5),
    planet: c.chance(0.75) ? c.r(18, 42) : 0, ring: c.chance(0.4), nebula: c.ri(0, 3),
  }
  c.sig('scene', c.variant)
  c.sig('wing', o.wing)
  c.sig('engines', o.engines)
  c.sig('ships', o.ships)
  c.sig('planetSize', sigBucket(o.planet, 10))
  c.sig('ring', o.ring)
  c.sig('nebula', o.nebula)
  c.sig('hullLen', sigBucket(o.len, 10))
  return scenes[c.variant](c, o)
}
