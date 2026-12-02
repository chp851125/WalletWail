import { celestial, clouds, common, farRidges, pine, sigBucket, skyBg } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, place, polygon, rect, times, xform } from '../util.ts'

type Building = 'barn' | 'silo' | 'house' | 'windmill'
type Animal = 'cow' | 'chicken' | 'sheep' | 'none'
type Crop = 'wheat' | 'corn' | 'rice'
interface Opts { building: Building; tilt: number; bend: number; fence: number; animal: Animal; animals: number; crop: Crop }
type K = ReturnType<typeof common>
type Scene = (c: DrawCtx, k: K, o: Opts) => string

const red = (c: DrawCtx) => mix('#a8322d', c.p.accent, 0.15)
const wood = (c: DrawCtx) => darken(mix(c.p.mid, '#8a6a4a', 0.6), 0.1)
const field = (c: DrawCtx) => mix(c.p.mid, '#9a8a3a', 0.5)

function barn(c: DrawCtx, col: string): string {
  let s = rect(-26, -30, 52, 30, col) + polygon([[-30, -30], [-20, -46], [20, -46], [30, -30]], darken(col, 0.25))
  if (c.detail >= 2) s += rect(-8, -20, 16, 20, darken(col, 0.45)) + line('M-8 -20L8 0M8 -20L-8 0', lighten(col, 0.4), 1.2)
  if (c.detail >= 3) s += rect(-4, -38, 8, 6, '#222')
  return s
}
const silo = (c: DrawCtx, col: string) => rect(-9, -52, 18, 52, col) + path('M-9 -52a9 9 0 0 1 18 0z', darken(col, 0.3)) + (c.detail >= 2 ? times(4, (i) => rect(-9, -44 + i * 11, 18, 1.2, darken(col, 0.3))) : '')
const house = (c: DrawCtx, col: string, snow = false) =>
  rect(-22, -24, 44, 24, col) + polygon([[-27, -24], [0, -46], [27, -24]], snow ? '#eef4f9' : darken(col, 0.4)) + rect(10, -42, 6, 14, darken(col, 0.3)) +
  (c.detail >= 2 ? rect(-14, -16, 9, 9, c.p.accent) + rect(5, -16, 9, 9, c.p.accent) + rect(-3, -12, 7, 12, darken(col, 0.5)) : '')
function windmill(c: DrawCtx, col: string, blades: number): string {
  let s = polygon([[-12, 0], [12, 0], [7, -60], [-7, -60]], col) + polygon([[-9, -60], [0, -72], [9, -60]], darken(col, 0.3))
  if (c.detail >= 1) {
    s += times(4, (i) => xform(0, -62, 1, blades + i * 90, polygon([[-2, 0], [2, 0], [4, -36], [-4, -36]], lighten(col, 0.5))))
    s += circle(0, -62, 3, '#222')
  }
  return s
}
const buildingAt = (c: DrawCtx, kind: Building, x: number, y: number, s: number, snow = false) => {
  const col = kind === 'house' ? lighten(c.p.mid, 0.4) : red(c)
  const art = kind === 'barn' ? barn(c, col) : kind === 'silo' ? silo(c, lighten(c.p.mid, 0.45)) : kind === 'house' ? house(c, col, snow) : windmill(c, wood(c), c.r(0, 90))
  return place(x, y, s, art)
}
const furrows = (c: DrawCtx, o: Opts, top: number, col: string): string => {
  const cx = 160 + o.tilt * 200
  const count = c.detail === 0 ? 0 : c.detail * 3 + 3
  return times(count, (i) => {
    const t = (i + 0.5) / count
    const xb = -60 + t * 440
    return path(`M${n(cx + (xb - cx) * 0.08)} ${top}Q${n((cx + xb) / 2 + o.bend * 40)} ${n((top + 190) / 2)} ${n(xb)} 190`, 'none', `stroke="${col}" stroke-width="${n(1 + t * 4)}" opacity=".7"`)
  })
}
const cropMarks = (c: DrawCtx, crop: Crop, top: number): string =>
  c.detail >= 3 ? times(c.detail * 10, () => {
    const x = c.r(0, 320)
    const y = c.r(top + 6, 185)
    const s = 0.5 + (y - top) / 60
    if (crop === 'corn') return line(`M${n(x)} ${n(y)}v${n(-9 * s)}`, '#6a9a3a', 1.6) + rect(x - 0.8, y - 6 * s, 2.4, 3 * s, '#e8c84a')
    if (crop === 'rice') return circle(x, y, 1.2 * s, '#a8c86a') + line(`M${n(x)} ${n(y)}q2 ${n(-5 * s)} 4 ${n(-7 * s)}`, '#a8c86a', 1)
    return line(`M${n(x)} ${n(y)}v${n(-8 * s)}M${n(x - 1.5)} ${n(y - 6 * s)}l1.5 ${n(-3 * s)}l1.5 ${n(3 * s)}`, '#e8c84a', 1.2)
  }) : ''
const fence = (c: DrawCtx, count: number, y: number) =>
  c.detail >= 2 && count > 0
    ? times(count, (i) => rect(12 + i * (296 / Math.max(1, count)), y - 12, 2.4, 14, '#d8c9a8')) + rect(10, y - 9, 300, 1.6, '#d8c9a8') + rect(10, y - 4, 300, 1.6, '#d8c9a8')
    : ''
function animal(c: DrawCtx, kind: Animal, x: number, y: number, s: number): string {
  if (kind === 'none' || c.detail < 2) return ''
  if (kind === 'chicken') return place(x, y, s, ellipse(0, -6, 6, 5, '#f4efe4') + circle(6, -11, 3, '#f4efe4') + polygon([[9, -11], [12, -10], [9, -9]], '#e8a028') + rect(5, -14, 2, 3, '#d33') + line('M-1 -2v3M2 -2v3', '#e8a028', 1))
  if (kind === 'sheep') return place(x, y, s, circle(0, -8, 7, '#f1efe8') + circle(-6, -6, 5, '#f1efe8') + circle(6, -6, 5, '#f1efe8') + circle(9, -10, 3, '#3a3a3a') + line('M-4 -2v6M4 -2v6', '#3a3a3a', 1.4))
  return place(x, y, s, ellipse(0, -10, 12, 7, '#f4efe4') + circle(12, -13, 4.5, '#f4efe4') + circle(-3, -11, 3, '#3a3a3a') + line('M-8 -4v8M-3 -4v8M4 -4v8M9 -4v8', '#3a3a3a', 1.6))
}
const animals = (c: DrawCtx, o: Opts, y: number, s: number) => times(o.animals, () => animal(c, o.animal, c.r(20, 300), y + c.r(-4, 8), s * c.r(0.8, 1.2)))
const ground = (c: DrawCtx, y: number, col = field(c)) => rect(0, y, 320, 190 - y, col)
const sky = (c: DrawCtx, k: K) => skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, k.kind === 'sun' ? 0.45 : 0.25))

const scenes: Scene[] = [
  // 0 穀倉晨光
  (c, k, o) => sky(c, k) + celestial(c, 'sun', c.r(50, 270), c.r(95, 115), c.r(20, 30)) + clouds(c, k.cloudCount, 15, 70, lighten(c.p.accent, 0.4), 0.4) + farRidges(c, k.far, 118, 16, c.p.mid, c.p.bg) +
    ground(c, 118) + buildingAt(c, o.building === 'windmill' ? 'barn' : o.building, c.r(90, 220), 138, c.r(1.2, 1.7)) + buildingAt(c, 'silo', c.r(230, 290), 138, c.r(1, 1.3)) +
    furrows(c, o, 140, darken(field(c), 0.3)) + cropMarks(c, o.crop, 140) + fence(c, o.fence, 160) + animals(c, o, 168, 1.1),
  // 1 風車
  (c, k, o) => sky(c, k) + celestial(c, k.kind, c.r(40, 280), c.r(30, 55), c.r(14, 22)) + clouds(c, k.cloudCount + 1, 15, 80, lighten(c.p.mid, 0.45)) + farRidges(c, k.far, 130, 18, c.p.mid, c.p.bg) +
    ground(c, 130) + buildingAt(c, 'windmill', c.r(100, 220), 148, c.r(1.6, 2.2)) + furrows(c, o, 148, darken(field(c), 0.3)) + cropMarks(c, o.crop, 148) + fence(c, o.fence, 168) + animals(c, o, 172, 1),
  // 2 收成麥田
  (c, k, o) => sky(c, k) + celestial(c, 'sun', c.r(50, 270), c.r(40, 70), c.r(18, 28)) + clouds(c, k.cloudCount, 15, 60, lighten(c.p.accent, 0.4), 0.4) +
    ground(c, 92, mix(field(c), '#e0b84a', 0.55)) + furrows(c, { ...o, crop: 'wheat' }, 92, darken(mix(field(c), '#e0b84a', 0.55), 0.25)) + cropMarks(c, 'wheat', 92) +
    buildingAt(c, 'barn', c.r(40, 280), 96, 0.7) + (c.detail >= 2 ? times(c.ri(1, 3), () => { const x = c.r(30, 290); const y = c.r(130, 175); return circle(x, y, c.r(8, 13), '#d8b24a') + circle(x, y, 4, darken('#d8b24a', 0.25)) }) : ''),
  // 3 果園
  (c, k, o) => sky(c, k) + clouds(c, k.cloudCount, 15, 60, lighten(c.p.mid, 0.45)) + farRidges(c, k.far, 105, 16, c.p.mid, c.p.bg) + ground(c, 105, mix(c.p.mid, '#4a8a3a', 0.5)) +
    times(Math.min(c.ri(2, 3), c.detail + 1), (r) => times(Math.min(c.ri(5, 8), c.detail * 3 + 2), (i, y = 118 + r * 24) => {
      const s = 0.6 + r * 0.35
      const x = 20 + i * (280 / 6) * (1 + r * 0.1) + c.r(-6, 6)
      return rect(x - 2 * s, y - 10 * s, 4 * s, 10 * s, '#5a3d28') + circle(x, y - 16 * s, 11 * s, darken(c.p.mid, 0.1)) + (c.detail >= 3 ? times(3, () => circle(x + c.r(-8, 8) * s, y - 16 * s + c.r(-8, 8) * s, 1.8 * s, c.chance(0.5) ? c.p2.a : '#d33')) : '')
    })) + fence(c, o.fence, 178) + animals(c, o, 176, 1.1),
  // 4 養雞場
  (c, k, o) => sky(c, k) + celestial(c, k.kind, c.r(40, 280), c.r(35, 60), c.r(14, 22)) + clouds(c, k.cloudCount, 15, 70, lighten(c.p.mid, 0.45)) + ground(c, 120) +
    place(c.r(60, 240), 140, c.r(1.6, 2.2), rect(-16, -16, 32, 16, wood(c)) + polygon([[-19, -16], [0, -28], [19, -16]], red(c)) + rect(-4, -10, 8, 10, '#222')) +
    fence(c, Math.max(4, o.fence), 160) + animals(c, { ...o, animal: o.animal === 'none' ? 'chicken' : o.animal, animals: Math.max(2, o.animals) }, 166, 1.5) + cropMarks(c, o.crop, 130),
  // 5 稻田梯田
  (c, k, o) => sky(c, k) + clouds(c, k.cloudCount, 15, 60, lighten(c.p.mid, 0.45)) + farRidges(c, k.far, 70, 18, c.p.mid, c.p.bg) +
    times(Math.min(c.ri(5, 7), c.detail * 2 + 2), (i) => {
      const y = 72 + i * 20
      return path(`M-10 190V${y}Q${n(c.r(60, 120))} ${n(y - c.r(6, 14))} 170 ${y}T330 ${n(y - c.r(0, 8))}V190z`, i % 2 ? mix(c.p.mid, '#4a8a3a', 0.6) : mix(c.p.bg, c.p2.c, 0.45))
    }) + cropMarks(c, 'rice', 80) + buildingAt(c, 'house', c.r(200, 280), 100, 0.7) + animals(c, o, 170, 1),
  // 6 溫室
  (c, k, o) => {
    const x = c.r(110, 210)
    const w = c.r(110, 150)
    const glass = path(`M${n(x - w / 2)} 150V100L${n(x - w / 4)} 70H${n(x + w / 4)}L${n(x + w / 2)} 100V150z`, '#cfe8f0', 'opacity=".35"')
    return sky(c, k) + clouds(c, k.cloudCount, 15, 60, lighten(c.p.mid, 0.45)) + ground(c, 140) + glass +
      (c.detail >= 2 ? times(5, (i) => line(`M${n(x - w / 2 + (i * w) / 4)} ${i === 0 || i === 4 ? 100 : 70}V150`, '#e8f4f8', 1.2, 'opacity=".7"')) + rect(x - w / 2, 100, w, 1.4, '#e8f4f8') : '') +
      (c.detail >= 1 ? times(Math.min(8, c.detail * 3), (i) => circle(x - w / 2 + 14 + i * ((w - 28) / 7), 144, c.r(4, 8), c.choice([darken(c.p.mid, 0.1), '#4a8a3a', c.p2.a]))) : '') + fence(c, o.fence, 172) + animals(c, o, 172, 1)
  },
  // 7 雪中農舍
  (c, k, o) => skyBg(c, mix(c.p.bg, '#9fb4c8', 0.2), '#d5e0ea') + clouds(c, k.cloudCount, 15, 60, '#fff', 0.6) + farRidges(c, k.far, 120, 20, '#b9c9d9', c.p.mid) + ground(c, 126, '#eef4f9') +
    buildingAt(c, o.building === 'windmill' ? 'house' : o.building, c.r(100, 220), 150, c.r(1.4, 1.9), true) + (c.detail >= 2 ? times(3, (i) => circle(222 + i * 4, 98 - i * 10, 3 + i, '#fff', 'opacity=".6"')) : '') +
    (c.detail >= 2 ? times(c.ri(3, 6), () => pine(c.r(5, 315), c.r(150, 175), c.r(24, 40), '#3f5d73', 2)) : '') + fence(c, o.fence, 172) + animals(c, o, 176, 1.1) +
    (c.detail >= 3 ? times(c.ri(25, 45), () => circle(c.r(0, 320), c.r(0, 180), c.r(0.8, 1.6), '#fff', 'opacity=".85"')) : ''),
]

export const farm: MotifFn = (c) => {
  const k = common(c)
  const o: Opts = {
    building: c.choice(['barn', 'silo', 'house', 'windmill'] as Building[]), tilt: c.r(-0.4, 0.4), bend: c.r(-1, 1), fence: c.ri(0, 10),
    animal: c.choice(['cow', 'chicken', 'sheep', 'none'] as Animal[]), animals: c.ri(1, 4), crop: c.choice(['wheat', 'corn', 'rice'] as Crop[]),
  }
  c.sig('building', o.building)
  c.sig('tilt', sigBucket(o.tilt, 0.2))
  c.sig('bend', sigBucket(o.bend, 0.5))
  c.sig('fence', sigBucket(o.fence, 3))
  c.sig('animal', o.animal)
  c.sig('animals', o.animals)
  c.sig('crop', o.crop)
  return scenes[c.variant](c, k, o)
}
