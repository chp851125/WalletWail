import { celestial, clouds, common, pine, roundTree, sigBucket, skyBg } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, polygon, rect, times } from '../util.ts'

type Species = 'pine' | 'round' | 'bamboo'
type Critter = 'deer' | 'owl' | 'none'
type Way = 'path' | 'stream' | 'none'
interface Opts { trees: number; species: Species; beams: number; critter: Critter; way: Way; glow: number; hmin: number; hmax: number }
type K = ReturnType<typeof common>
type Scene = (c: DrawCtx, k: K, o: Opts) => string

function tree(c: DrawCtx, sp: Species, x: number, base: number, h: number, fill: string, accent = fill): string {
  if (sp === 'pine') return pine(x, base, h, fill, c.detail >= 3 ? 3 : 2)
  if (sp === 'round') return roundTree(x, base, h, accent, darken(fill, 0.3))
  const w = Math.max(2, h * 0.05)
  return rect(x - w / 2, base - h, w, h, fill) +
    (c.detail >= 4 ? times(Math.floor(h / 36), (i) => rect(x - w, base - h + 10 + i * 36, w * 2, 1.6, darken(fill, 0.3))) : '')
}
const row = (c: DrawCtx, o: Opts, total: number, base: number, hmin: number, hmax: number, fill: string, accent?: string) => {
  const count = Math.min(total, [2, 5, 10, 99, 99][c.detail])
  return times(count, (i) => tree(c, o.species, (320 / count) * (i + 0.5) + c.r(-10, 10), base + c.r(-4, 4), c.r(hmin, hmax), fill, accent))
}
const beams = (c: DrawCtx, count: number, x0: number) =>
  c.detail >= 2
    ? times(count, () => {
        const x = x0 + c.r(-50, 50)
        return polygon([[x, 0], [x + 14, 0], [x + c.r(-40, 60) + 40, 170], [x + c.r(-40, 60), 170]], c.p.accent, 'opacity=".09"')
      })
    : ''
const flies = (c: DrawCtx, count: number, color: string) =>
  c.detail >= 3 ? times(count, () => circle(c.r(0, 320), c.r(70, 170), c.r(0.7, 1.7), color, 'opacity=".9"')) : ''
const shroom = (x: number, y: number, s: number, cap: string) =>
  rect(x - s * 0.15, y - s * 0.5, s * 0.3, s * 0.5, '#e8e0cc') + path(`M${n(x - s * 0.55)} ${n(y - s * 0.45)}a${n(s * 0.55)} ${n(s * 0.5)} 0 0 1 ${n(s * 1.1)} 0z`, cap)
const mushrooms = (c: DrawCtx, count: number, y: number) =>
  c.detail >= 2 ? times(count, (i) => shroom(c.r(10, 310), y + c.r(-6, 10), c.r(8, 18), i % 2 ? c.p2.a : c.p.accent) + '') : ''

function critter(c: DrawCtx, kind: Critter, x: number, y: number, fill: string): string {
  if (kind === 'none' || c.detail < 2) return ''
  if (kind === 'owl') {
    return rect(x - 22, y + 8, 44, 3, darken(fill, 0.2)) + ellipse(x, y, 7, 9, fill) + polygon([[x - 6, y - 7], [x - 4, y - 13], [x - 1, y - 8]], fill) +
      polygon([[x + 6, y - 7], [x + 4, y - 13], [x + 1, y - 8]], fill) + circle(x - 3, y - 3, 2, c.p2.a) + circle(x + 3, y - 3, 2, c.p2.a)
  }
  const d = darken(fill, 0.1)
  return ellipse(x, y, 12, 6, d) + rect(x + 8, y - 13, 3, 12, d) + circle(x + 11, y - 14, 3.5, d) +
    line(`M${n(x + 11)} ${n(y - 17)}l-3 -7m3 7l4 -6`, d, 1) + line(`M${n(x - 8)} ${n(y + 3)}v10M${n(x - 3)} ${n(y + 4)}v10M${n(x + 4)} ${n(y + 4)}v10M${n(x + 9)} ${n(y + 3)}v10`, d, 1.6)
}
function way(c: DrawCtx, kind: Way, cx: number): string {
  if (kind === 'none') return ''
  const col = kind === 'path' ? lighten(c.p.mid, 0.2) : mix(c.p.bg, c.p2.c, 0.45)
  return polygon([[cx - 4, 120], [cx + 4, 120], [cx + c.r(40, 70), 182], [cx - c.r(40, 70), 182]], col, 'opacity=".85"')
}
const sky = (c: DrawCtx, night: boolean) => skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, night ? 0.08 : 0.3))
const ground = (c: DrawCtx, y: number, k = 0.5) => rect(0, y, 320, 190 - y, darken(c.p.bg, k))
const darkTree = (c: DrawCtx) => darken(c.p.bg, 0.35)

const scenes: Scene[] = [
  // 0 密林
  (c, k, o) => sky(c, false) + celestial(c, k.kind, c.r(40, 270), c.r(30, 50), c.r(12, 20)) + clouds(c, k.cloudCount, 15, 60, lighten(c.p.mid, 0.4)) +
    row(c, o, o.trees, 124, o.hmin * 0.7, o.hmax * 0.8, mix(c.p.mid, c.p.bg, 0.25)) + beams(c, o.beams, c.r(80, 240)) +
    row(c, o, Math.ceil(o.trees * 0.7), 150, o.hmin, o.hmax, darken(c.p.mid, 0.3)) + ground(c, 155) +
    tree(c, o.species, c.r(20, 60), 172, c.r(120, 145), darkTree(c)) + tree(c, o.species, c.r(260, 300), 172, c.r(105, 135), darkTree(c)) + mushrooms(c, o.glow, 170),
  // 1 闊葉林
  (c, k, o) => sky(c, false) + celestial(c, k.kind, c.r(40, 280), c.r(25, 45), c.r(12, 20)) + clouds(c, k.cloudCount, 15, 60, lighten(c.p.mid, 0.45)) +
    row(c, { ...o, species: 'round' }, Math.ceil(o.trees * 0.8), 125, o.hmin * 0.6, o.hmax * 0.7, mix(c.p.mid, c.p.bg, 0.3), mix(c.p.mid, c.p2.c, 0.35)) +
    ground(c, 140, 0.25) + row(c, { ...o, species: 'round' }, Math.ceil(o.trees / 2), 160, o.hmin, o.hmax, darken(c.p.mid, 0.4), mix(darken(c.p.mid, 0.2), c.p2.c, 0.3)) +
    beams(c, o.beams, 160) + critter(c, o.critter, c.r(80, 240), 168, darkTree(c)) + flies(c, o.glow * 2, lighten(c.p.accent, 0.4)),
  // 2 霧林小徑
  (c, _k, o) => {
    const cx = c.r(140, 180)
    return sky(c, false) + row(c, o, o.trees, 118, o.hmin * 0.5, o.hmax * 0.6, mix(c.p.mid, c.p.bg, 0.45)) + (c.detail >= 1 ? rect(0, 100, 320, 80, lighten(c.p.mid, 0.5), 'opacity=".18"') : '') +
      ground(c, 120, 0.3) + way(c, o.way === 'none' ? 'path' : o.way, cx) +
      times(Math.ceil(o.trees / 2), (i) => tree(c, o.species, i % 2 ? c.r(10, cx - 50) : c.r(cx + 50, 310), 172 + c.r(-6, 6), c.r(o.hmin, o.hmax * 1.2), darkTree(c))) +
      (c.detail >= 3 ? times(2, () => ellipse(c.r(0, 320), c.r(110, 160), c.r(50, 100), c.r(4, 8), '#fff', 'opacity=".12"')) : '') + critter(c, o.critter, c.r(30, 90), 166, darkTree(c))
  },
  // 3 月光林地
  (c, _k, o) => skyBg(c, darken(c.p.bg, 0.3), mix(c.p.mid, c.p.bg, 0.5)) + celestial(c, 'moon', c.r(100, 220), c.r(30, 55), c.r(18, 28)) +
    (c.detail >= 2 ? polygon([[150, 0], [170, 0], [250, 170], [90, 170]], '#cfe', 'opacity=".07"') : '') + row(c, o, o.trees, 140, o.hmin * 0.7, o.hmax * 0.8, darken(c.p.mid, 0.3)) +
    ellipse(160, 168, c.r(70, 110), 14, lighten(c.p.mid, 0.1), 'opacity=".6"') + tree(c, o.species, c.r(15, 45), 175, c.r(120, 150), darkTree(c)) +
    tree(c, o.species, c.r(275, 305), 175, c.r(120, 150), darkTree(c)) + critter(c, o.critter, c.r(130, 190), 166, darken(c.p.bg, 0.6)) + flies(c, o.glow * 2, c.p2.a),
  // 4 秋林
  (c, _k, o) => sky(c, false) + celestial(c, 'sun', c.r(50, 270), c.r(30, 50), c.r(14, 22)) +
    row(c, { ...o, species: 'round' }, o.trees, 130, o.hmin * 0.6, o.hmax * 0.8, darken(c.p.accent, 0.5), c.p2.a) + ground(c, 148, 0.2) +
    row(c, { ...o, species: 'round' }, Math.ceil(o.trees * 0.6), 165, o.hmin, o.hmax, darken(c.p.bg, 0.3), c.choice([c.p.accent, c.p2.a, c.p2.b])) +
    (c.detail >= 2 ? times(o.glow * 5 + 8, () => circle(c.r(0, 320), c.r(120, 185), c.r(1.5, 3), c.choice([c.p.accent, c.p2.a, c.p2.b]))) : '') + critter(c, o.critter, c.r(60, 260), 170, darkTree(c)),
  // 5 竹林
  (c, _k, o) => {
    const stalk = mix(c.p.mid, '#9c9', 0.35)
    return sky(c, false) + beams(c, Math.max(1, o.beams), c.r(100, 220)) + row(c, { ...o, species: 'bamboo' }, o.trees + 3, 180, 130, 190, mix(stalk, c.p.bg, 0.45)) +
      row(c, { ...o, species: 'bamboo' }, o.trees, 190, 150, 230, stalk) + ground(c, 168, 0.3) +
      (c.detail >= 3 ? times(c.ri(6, 12), () => { const x = c.r(0, 320); const y = c.r(0, 100); return polygon([[x, y], [x + 12, y + 3], [x + 2, y + 7]], darken(stalk, 0.2), 'opacity=".8"') }) : '') +
      critter(c, o.critter, c.r(60, 260), 176, darkTree(c))
  },
  // 6 魔法森林
  (c, _k, o) => skyBg(c, darken(c.p.bg, 0.4), mix(c.p.bg, c.p2.c, 0.3)) + row(c, o, o.trees, 130, o.hmin * 0.7, o.hmax * 0.8, darken(c.p.mid, 0.4)) + ground(c, 150, 0.5) +
    row(c, o, Math.ceil(o.trees * 0.6), 168, o.hmin, o.hmax, darken(c.p.bg, 0.5)) + mushrooms(c, o.glow * 3 + 3, 165) +
    (c.detail >= 2 ? times(Math.max(2, o.glow), () => { const x = c.r(20, 300); return circle(x, 160, c.r(14, 24), c.p2.a, 'opacity=".16"') }) : '') + flies(c, o.glow * 5 + 6, c.p2.a) + critter(c, o.critter, c.r(70, 250), 168, darkTree(c)),
  // 7 雪林
  (c, k, o) => skyBg(c, mix(c.p.bg, '#8fa3b8', 0.2), '#d5e0ea') + clouds(c, k.cloudCount, 15, 60, '#fff', 0.6) +
    row(c, { ...o, species: 'pine' }, o.trees, 128, o.hmin * 0.6, o.hmax * 0.8, '#7f98ad') + ground(c, 150, 0) + rect(0, 150, 320, 40, '#eef4f9') +
    row(c, { ...o, species: 'pine' }, Math.ceil(o.trees * 0.6), 168, o.hmin, o.hmax, '#3f5d73') + beams(c, o.beams, 160) +
    (c.detail >= 3 ? times(c.ri(25, 45), () => circle(c.r(0, 320), c.r(0, 180), c.r(0.8, 1.6), '#fff', 'opacity=".85"')) : '') + critter(c, o.critter, c.r(60, 260), 172, '#2c4558'),
]

export const forest: MotifFn = (c) => {
  const k = common(c)
  const o: Opts = {
    trees: c.ri(5, 12), species: c.choice(['pine', 'round', 'bamboo'] as Species[]), beams: c.ri(0, 3),
    critter: c.choice(['deer', 'owl', 'none'] as Critter[]), way: c.choice(['path', 'stream', 'none'] as Way[]),
    glow: c.ri(0, 5), hmin: c.r(45, 65), hmax: c.r(75, 105),
  }
  c.sig('species', o.species)
  c.sig('trees', o.trees)
  c.sig('beams', o.beams)
  c.sig('critter', o.critter)
  c.sig('way', o.way)
  c.sig('glow', o.glow)
  c.sig('height', sigBucket(o.hmax, 10))
  return scenes[c.variant](c, k, o)
}
