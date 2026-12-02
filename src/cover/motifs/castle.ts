import { celestial, clouds, common, farRidges, pine, sigBucket, skyBg } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, path, polygon, rect, stars, times } from '../util.ts'
import { castleAt, type CastleOpts, type RoofKind } from './castleParts.ts'

type K = ReturnType<typeof common>
type Scene = (c: DrawCtx, k: K, o: CastleOpts) => string

const isNight = (k: K) => k.kind === 'moon' || k.kind === 'twin'
const sky = (c: DrawCtx, k: K) => skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, isNight(k) ? 0.12 : 0.45))
const field = (c: DrawCtx, y: number, k = 0.3) =>
  path(`M-10 190V${y}Q${c.r(60, 120)} ${y - c.r(4, 12)} 170 ${y}T330 ${y - 2}V190z`, darken(c.p.bg, k))
const trees = (c: DrawCtx, y: number, n: number, fill: string) =>
  c.detail >= 2 ? times(n, () => pine(c.r(5, 315), y + c.r(0, 8), c.r(20, 38), fill, 2)) : ''
const rocks = (c: DrawCtx, y: number, fill: string) =>
  c.detail >= 2 ? times(c.ri(3, 6), () => ellipse(c.r(10, 310), y + c.r(0, 10), c.r(8, 18), c.r(4, 8), fill)) : ''
const lightCloud = (c: DrawCtx) => lighten(c.p.mid, 0.4)

const scenes: Scene[] = [
  // 0 單堡日落
  (c, k, o) => {
    const by = c.r(95, 118)
    return sky(c, k) + celestial(c, k.kind, c.r(60, 260), by - c.r(5, 30), c.r(16, 26)) +
      clouds(c, k.cloudCount, 20, 80, lightCloud(c)) + farRidges(c, k.far, 125, 30, c.p.mid, c.p.bg) +
      castleAt(c, c.r(130, 190), 152, c.r(0.9, 1.3), o) + field(c, 150) + trees(c, 168, 8, darken(c.p.bg, 0.55))
  },
  // 1 雙堡對望
  (c, k, o) => {
    const gap = c.r(150, 210)
    const x0 = 160 - gap / 2
    const o2 = { ...o, towers: c.detail < 2 ? 2 : Math.max(2, o.towers - 1), keepW: o.keepW * 0.8 }
    return sky(c, k) + celestial(c, k.kind, c.r(130, 190), c.r(25, 50), c.r(14, 22)) +
      stars(c.fine, c.detail >= 3 ? 20 : 0, '#fff', 70) + farRidges(c, k.far, 130, 22, c.p.mid, c.p.bg) +
      castleAt(c, x0, 148, c.r(0.7, 0.95), o) + castleAt(c, x0 + gap, 150, c.r(0.65, 0.9), o2, -1) +
      field(c, 152, 0.4) + clouds(c, k.cloudCount, 15, 70, lightCloud(c)) +
      (c.detail >= 3 ? line(`M${x0 + 30} 140Q160 ${c.r(100, 120)} ${160 + gap / 2 - 30} 142`, c.p2.a, 0.8, 'opacity=".6"') : '')
  },
  // 2 山頂要塞
  (c, k, o) => {
    const x = c.r(120, 200)
    const w = c.r(90, 130)
    const top = c.r(95, 115)
    const mount = polygon([[x - w, 190], [x - w * 0.3, top + 6], [x + w * 0.3, top], [x + w, 190]], darken(c.p.mid, 0.35))
    return sky(c, k) + celestial(c, k.kind, c.r(40, 270), c.r(22, 45), c.r(14, 22)) +
      clouds(c, k.cloudCount, 30, 120, lighten(c.p.mid, 0.45)) + farRidges(c, k.far, 140, 28, c.p.mid, c.p.bg) +
      mount + castleAt(c, x, top + 4, c.r(0.8, 1.1), o) +
      (c.detail >= 2 ? polygon([[x - w, 190], [x - w * 0.3, top + 6], [x - w * 0.55, 150]], lighten(c.p.mid, 0.1), 'opacity=".4"') : '') +
      trees(c, 178, 6, darken(c.p.bg, 0.5))
  },
  // 3 湖畔倒影
  (c, k, o) => {
    const wy = c.r(118, 134)
    const cx = c.r(110, 210)
    const sc = c.r(0.8, 1.1)
    const lake = rect(0, wy, 320, 190 - wy, mix(c.p.bg, c.p.mid, 0.45))
    const mirror = `<g transform="translate(0 ${2 * wy}) scale(1 -1)" opacity=".35">${castleAt(c, cx, wy - 1, sc, o)}</g>`
    return sky(c, k) + celestial(c, k.kind, c.r(50, 270), c.r(28, 50), c.r(14, 22)) +
      clouds(c, k.cloudCount, 20, 80, lightCloud(c)) + farRidges(c, k.far, wy - 4, 24, c.p.mid, c.p.bg) +
      lake + (c.detail >= 3 ? mirror : '') + castleAt(c, cx, wy, sc, o) +
      (c.detail >= 2 ? times(c.ri(4, 8), () => line(`M${c.r(10, 300)} ${c.r(wy + 8, 175)}h${c.r(14, 40)}`, lighten(c.p.mid, 0.4), 1, 'opacity=".5"')) : '') +
      trees(c, wy + 2, 4, darken(c.p.bg, 0.5))
  },
  // 4 浮空島城堡
  (c, k, o) => {
    const x = c.r(130, 190)
    const w = c.r(70, 100)
    const y = c.r(110, 125)
    const rock = polygon([[x - w, y], [x + w, y], [x + w * 0.4, y + c.r(40, 58)], [x + w * 0.05, y + c.r(55, 75)], [x - w * 0.5, y + c.r(30, 45)]], darken(c.p.mid, 0.4))
    return sky(c, k) + celestial(c, k.kind, c.r(40, 280), c.r(25, 55), c.r(14, 24)) +
      clouds(c, Math.max(2, k.cloudCount + 1), 110, 170, lighten(c.p.mid, 0.5), 0.5) +
      rock + rect(x - w, y - 3, w * 2, 6, darken(c.p.accent, 0.5)) + castleAt(c, x, y - 2, c.r(0.75, 1), o) +
      (c.detail >= 2 ? times(c.ri(1, 3), () => ellipse(c.r(15, 300), c.r(40, 150), c.r(10, 20), c.r(3, 5), darken(c.p.mid, 0.4))) : '') +
      (c.detail >= 3 ? line(`M${x + w * 0.1} ${y + 8}v${c.r(30, 50)}`, c.p2.c, 1.2, 'opacity=".5"') : '')
  },
  // 5 廢墟夜景
  (c, k, o) => {
    const cx = c.r(110, 210)
    return skyBg(c, darken(c.p.bg, 0.3), mix(c.p.mid, c.p.bg, 0.4)) + stars(c.fine, c.detail >= 2 ? 24 : 0, '#fff', 90) +
      celestial(c, k.kind === 'sun' ? 'moon' : k.kind, c.r(50, 270), c.r(25, 50), c.r(16, 26)) +
      farRidges(c, k.far, 130, 24, c.p.mid, c.p.bg) + castleAt(c, cx, 150, c.r(0.9, 1.2), { ...o, ruin: true }) +
      field(c, 150, 0.5) + rocks(c, 165, darken(c.p.bg, 0.6)) +
      (c.detail >= 3 ? times(4, () => ellipse(c.r(0, 320), c.r(135, 165), c.r(40, 80), c.r(3, 6), lighten(c.p.mid, 0.5), 'opacity=".16"')) : '') +
      (c.detail >= 4 ? times(c.ri(3, 6), () => circle(c.r(20, 300), c.r(100, 170), 1.3, c.p2.a)) : '')
  },
  // 6 城牆與吊橋
  (c, k, o) => {
    const gx = c.r(125, 195)
    const wallTop = c.r(108, 120)
    const moat = rect(0, 150, 320, 40, mix(c.p.bg, c.p.mid, 0.4))
    const wall = rect(0, wallTop, 320, 150 - wallTop, lighten(c.p.mid, 0.15)) +
      times(c.detail >= 2 ? 22 : 11, (i) => rect(i * (c.detail >= 2 ? 15 : 30) + 1, wallTop - 6, c.detail >= 2 ? 8 : 14, 6, lighten(c.p.mid, 0.15)))
    const gate = path(`M${gx - 14} 150v-26a14 16 0 0 1 28 0v26z`, darken(c.p.bg, 0.55))
    const bridge = polygon([[gx - 12, 150], [gx + 12, 150], [gx + c.r(18, 30), 182], [gx - c.r(18, 30), 182]], darken(c.p.accent, 0.5))
    return sky(c, k) + celestial(c, k.kind, c.r(50, 270), c.r(28, 50), c.r(14, 22)) +
      clouds(c, k.cloudCount, 15, 70, lightCloud(c)) + farRidges(c, k.far, 110, 20, c.p.mid, c.p.bg) +
      castleAt(c, gx, wallTop + 2, c.r(0.8, 1.1), o) + wall + gate + moat + bridge +
      (c.detail >= 3 ? times(c.ri(3, 6), (i) => rect(20 + i * c.r(40, 60), wallTop + 14, 5, 9, c.chance(o.lit) ? c.p.accent : darken(c.p.bg, 0.5))) : '') +
      (c.detail >= 3 ? line(`M${gx - 11} 150L${gx - 8} ${wallTop + 5}M${gx + 11} 150L${gx + 8} ${wallTop + 5}`, '#222', 1) : '')
  },
  // 7 雪中城堡
  (c, k, o) => {
    const cx = c.r(120, 200)
    return skyBg(c, mix(c.p.bg, '#9fb4c8', 0.2), mix('#cfdbe8', c.p.mid, 0.25)) +
      celestial(c, k.kind, c.r(50, 270), c.r(25, 50), c.r(14, 22)) +
      clouds(c, Math.max(1, k.cloudCount), 20, 80, '#ffffff', 0.55) + farRidges(c, k.far, 128, 26, '#b9c9d9', c.p.mid) +
      castleAt(c, cx, 152, c.r(0.85, 1.2), { ...o, snow: true }) +
      path(`M-10 190V${c.r(150, 158)}Q160 ${c.r(140, 150)} 330 ${c.r(150, 160)}V190z`, '#e8f0f8') +
      trees(c, 170, 7, '#47657a') +
      (c.detail >= 3 ? times(c.ri(25, 45), () => circle(c.r(0, 320), c.r(0, 180), c.r(0.8, 1.6), '#fff', 'opacity=".8"')) : '')
  },
]

const ROOFS: RoofKind[] = ['cone', 'onion', 'flat']

export const castle: MotifFn = (c) => {
  const k = common(c)
  const o: CastleOpts = {
    towers: c.ri(2, 6), keepW: c.r(56, 92), keepH: c.r(48, 74),
    roof: c.choice(ROOFS), lit: c.r(0.2, 0.9), flags: c.ri(0, 4), dir: c.chance(0.5) ? 1 : -1,
  }
  c.sig('towers', o.towers)
  c.sig('aspect', sigBucket(o.keepW / o.keepH, 0.2))
  c.sig('roof', o.roof)
  c.sig('lit', sigBucket(o.lit, 0.2))
  c.sig('flags', o.flags)
  c.sig('flagDir', o.dir)
  return scenes[c.variant](c, k, o)
}
