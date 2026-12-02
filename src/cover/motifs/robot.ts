import { sigBucket, skyBg } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, polygon, rect, stars, times } from '../util.ts'

type Head = 'square' | 'round' | 'trapezoid'
type Eyes = 'one' | 'two' | 'three' | 'bar'
type Back = 'circuit' | 'factory' | 'stars'
interface Opts { head: Head; eyes: Eyes; antennas: number; screws: number; lines: number; gears: number; gearSize: number; back: Back }
type Scene = (c: DrawCtx, o: Opts) => string

const metal = (c: DrawCtx) => lighten(c.p.mid, 0.3)

function gear(c: DrawCtx, x: number, y: number, r: number, fill: string): string {
  const teeth = c.ri(6, 10)
  const pts: [number, number][] = []
  for (let i = 0; i < teeth * 2; i++) {
    const a = (Math.PI * i) / teeth
    const rr = i % 2 ? r * 0.82 : r
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr])
  }
  return polygon(pts, fill) + circle(x, y, r * 0.35, darken(fill, 0.5))
}
const gears = (c: DrawCtx, o: Opts, fill: string) =>
  c.detail >= 2 ? times(Math.min(o.gears, c.detail * 2), (i) => gear(c, c.r(15, 305), c.r(15, 165), o.gearSize * c.r(0.6, 1.4), i % 2 ? fill : darken(fill, 0.15))) : ''

function backdrop(c: DrawCtx, o: Opts): string {
  const base = skyBg(c, darken(c.p.bg, 0.2), mix(c.p.bg, c.p.mid, 0.4))
  if (o.back === 'stars') return base + (c.detail >= 2 ? stars(c.fine, 40, '#fff', 180) : '')
  if (o.back === 'circuit') {
    return base + (c.detail >= 2 ? times(c.detail * 4, () => {
      const x = c.r(0, 320)
      const y = c.r(0, 180)
      return line(`M${n(x)} ${n(y)}h${n(c.r(-80, 80))}v${n(c.r(-50, 50))}h${n(c.r(10, 40))}`, c.p2.c, 1.2, 'opacity=".35"') + circle(x, y, 2, c.p2.c, 'opacity=".6"')
    }) : '')
  }
  return base + (c.detail >= 2 ? times(c.ri(2, 4), (i) => rect(20 + i * c.r(70, 90), c.r(15, 40), c.r(36, 60), c.r(30, 50), mix(c.p.bg, c.p2.a, 0.3), 'opacity=".6"')) +
    rect(0, 150, 320, 8, darken(c.p.mid, 0.3)) : '')
}

function eyes(c: DrawCtx, kind: Eyes, cx: number, cy: number, s: number): string {
  const glow = c.choice([c.p.accent, c.p2.a, c.p2.b])
  const dark = darken(c.p.bg, 0.6)
  if (kind === 'one') return circle(cx, cy, 12 * s, dark) + circle(cx, cy, 8 * s, glow) + circle(cx - 2 * s, cy - 2 * s, 2.4 * s, '#fff')
  if (kind === 'bar') return rect(cx - 26 * s, cy - 5 * s, 52 * s, 10 * s, dark) + rect(cx - 22 * s, cy - 2.5 * s, 44 * s, 5 * s, glow)
  const pos = kind === 'two' ? [-16, 16] : [-22, 0, 22]
  return pos.map((dx) => circle(cx + dx * s, cy, 7.5 * s, dark) + circle(cx + dx * s, cy, 4.8 * s, glow)).join('')
}

function head(c: DrawCtx, o: Opts, cx: number, cy: number, w: number, h: number, kind: Head = o.head): string {
  const col = metal(c)
  let s = ''
  if (c.detail >= 1) {
    s += times(Math.min(o.antennas, 3), (i) => {
      const ax = cx + (i - (Math.min(o.antennas, 3) - 1) / 2) * w * 0.28
      return line(`M${n(ax)} ${n(cy - h / 2)}v${n(-h * 0.28)}`, darken(col, 0.3), 2) + circle(ax, cy - h / 2 - h * 0.3, 3.2, i % 2 ? c.p2.a : c.p.accent)
    })
  }
  if (kind === 'round') s += ellipse(cx, cy, w / 2, h / 2, col)
  else if (kind === 'trapezoid') s += polygon([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w * 0.36, cy + h / 2], [cx - w * 0.36, cy + h / 2]], col)
  else s += rect(cx - w / 2, cy - h / 2, w, h, col, `rx="${n(Math.min(w, h) * 0.1)}"`)
  s += eyes(c, o.eyes, cx, cy - h * 0.08, Math.min(w, h) / 70)
  if (c.detail >= 2) s += rect(cx - w * 0.22, cy + h * 0.22, w * 0.44, h * 0.14, darken(col, 0.5)) + times(4, (i) => line(`M${n(cx - w * 0.15 + i * w * 0.1)} ${n(cy + h * 0.22)}v${n(h * 0.14)}`, col, 1))
  if (c.detail >= 3) {
    s += times(Math.min(o.lines, 3), (i) => line(`M${n(cx - w * 0.42)} ${n(cy - h * 0.3 + i * h * 0.18)}h${n(w * 0.84)}`, darken(col, 0.25), 1, 'opacity=".5"'))
    s += times(Math.min(o.screws, 4), (i) => circle(cx + (i % 2 ? 1 : -1) * w * 0.4, cy + (i < 2 ? -1 : 1) * h * 0.38, 2.2, darken(col, 0.45)))
  }
  if (c.detail >= 4) s += times(Math.max(0, o.screws - 4), (i) => circle(cx - w * 0.3 + i * w * 0.2, cy - h * 0.46, 1.6, darken(col, 0.45)))
  return s
}

function body(c: DrawCtx, cx: number, top: number, w: number, h: number): string {
  const col = darken(metal(c), 0.12)
  let s = rect(cx - w / 2, top, w, h, col, `rx="4"`)
  if (c.detail >= 2) s += circle(cx, top + h * 0.4, w * 0.16, c.p.accent) + rect(cx - w * 0.3, top + h * 0.7, w * 0.6, 4, darken(col, 0.35))
  if (c.detail >= 3) s += rect(cx - w / 2 - 12, top + 4, 12, h * 0.8, darken(col, 0.15), 'rx="3"') + rect(cx + w / 2, top + 4, 12, h * 0.8, darken(col, 0.15), 'rx="3"')
  return s
}
const ground = (c: DrawCtx, y: number) => rect(0, y, 320, 190 - y, darken(c.p.bg, 0.5))

const scenes: Scene[] = [
  // 0 正面頭像
  (c, o) => backdrop(c, o) + gears(c, o, darken(c.p.mid, 0.1)) + rect(142, 135, 36, 40, darken(metal(c), 0.3)) + head(c, o, 160 + c.r(-10, 10), c.r(78, 90), c.r(100, 130), c.r(80, 100)),
  // 1 全身站立
  (c, o) => {
    const cx = c.r(130, 190)
    const legs = rect(cx - 22, 128, 14, 42, darken(metal(c), 0.2)) + rect(cx + 8, 128, 14, 42, darken(metal(c), 0.2)) + rect(cx - 26, 168, 22, 8, darken(metal(c), 0.35)) + rect(cx + 4, 168, 22, 8, darken(metal(c), 0.35))
    return backdrop(c, o) + gears(c, o, darken(c.p.mid, 0.1)) + ground(c, 172) + legs + body(c, cx, 74, c.r(54, 70), 56) + head(c, o, cx, 52, c.r(40, 54), c.r(30, 42))
  },
  // 2 機械臂特寫
  (c, o) => {
    const col = metal(c)
    const j1: [number, number] = [c.r(220, 260), c.r(130, 160)]
    const j2: [number, number] = [c.r(130, 170), c.r(60, 90)]
    const claw = polygon([[j2[0], j2[1]], [j2[0] - 34, j2[1] - 22], [j2[0] - 28, j2[1] - 4]], c.p.accent) + polygon([[j2[0], j2[1]], [j2[0] - 34, j2[1] + 22], [j2[0] - 28, j2[1] + 4]], c.p2.a)
    return backdrop(c, o) + gears(c, o, darken(c.p.mid, 0.1)) + line(`M330 190L${n(j1[0])} ${n(j1[1])}L${n(j2[0])} ${n(j2[1])}`, darken(col, 0.2), 20, 'stroke-linecap="round" stroke-linejoin="round"') +
      line(`M330 190L${n(j1[0])} ${n(j1[1])}L${n(j2[0])} ${n(j2[1])}`, col, 12, 'stroke-linecap="round" stroke-linejoin="round"') +
      circle(j1[0], j1[1], 14, darken(col, 0.3)) + circle(j1[0], j1[1], 5, c.p.accent) + circle(j2[0], j2[1], 11, darken(col, 0.3)) + claw +
      (c.detail >= 3 ? times(c.ri(2, 4), () => circle(c.r(j2[0], j1[0]), c.r(j2[1], j1[1]), 1.6, '#fff', 'opacity=".7"')) : '')
  },
  // 3 雙機器人對視
  (c, o) => {
    const one = (cx: number, flip: number, o2: Opts) => body(c, cx, 92, 42, 50) + head(c, o2, cx + flip * 4, 64, 44, 34) + rect(cx - 16, 140, 10, 34, darken(metal(c), 0.2)) + rect(cx + 6, 140, 10, 34, darken(metal(c), 0.2))
    const spark = c.detail >= 2 ? polygon([[160, 70], [150, 98], [160, 92], [152, 120], [172, 88], [162, 94]], c.p2.a) : ''
    return backdrop(c, o) + gears(c, o, darken(c.p.mid, 0.1)) + ground(c, 172) + one(c.r(70, 100), 1, o) + one(c.r(220, 250), -1, { ...o, head: o.head === 'round' ? 'square' : o.head === 'square' ? 'trapezoid' : 'round', eyes: o.eyes === 'one' ? 'two' : 'one' }) + spark
  },
  // 4 圓形可愛機器人
  (c, o) => {
    const cx = c.r(140, 180)
    const r = c.r(46, 62)
    return backdrop(c, o) + ground(c, 160) + ellipse(cx, 162, r * 0.9, 7, '#000', 'opacity=".3"') + circle(cx, 118, r, metal(c)) + circle(cx + r * 0.3, 108, r * 0.7, lighten(metal(c), 0.12), 'opacity=".5"') +
      circle(cx - r - 6, 120, 10, darken(metal(c), 0.2)) + circle(cx + r + 6, 120, 10, darken(metal(c), 0.2)) + head(c, { ...o, head: 'round' }, cx, 78, r * 1.1, r * 0.8, 'round') +
      (c.detail >= 3 ? circle(cx, 128, 8, c.p.accent) + circle(cx, 128, 14, c.p.accent, 'opacity=".2"') : '') + gears(c, o, darken(c.p.mid, 0.1))
  },
  // 5 戰鬥機甲
  (c, o) => {
    const cx = c.r(140, 180)
    const dark = darken(metal(c), 0.25)
    const shoulder = (sx: number) => rect(sx - 15, 56, 30, 16, dark) + rect(sx - 4, 28, 8, 32, darken(dark, 0.2)) + (c.detail >= 2 ? circle(sx, 28, 4, c.p2.a) : '')
    return backdrop(c, o) + ground(c, 168) + rect(cx - 36, 118, 24, 52, dark) + rect(cx + 12, 118, 24, 52, dark) + rect(cx - 40, 164, 32, 10, darken(dark, 0.3)) + rect(cx + 8, 164, 32, 10, darken(dark, 0.3)) +
      body(c, cx, 62, 80, 62) + shoulder(cx - 50) + shoulder(cx + 50) + rect(cx - 18, 36, 36, 26, metal(c), 'rx="4"') + rect(cx - 15, 44, 30, 7, c.chance(0.5) ? c.p.accent : c.p2.b) +
      (c.detail >= 3 ? polygon([[cx - 18, 36], [cx, 22], [cx + 18, 36]], dark) : '') + gears(c, o, darken(c.p.mid, 0.1))
  },
  // 6 工廠生產線
  (c, o) => {
    const by = c.r(130, 142)
    const parts = times(Math.min(c.ri(3, 5), c.detail * 2 + 1), (i) => head(c, { ...o, antennas: 1 }, 40 + i * c.r(56, 70), by - 16, 26, 22))
    const arm = rect(c.r(120, 200), 0, 10, 60, darken(metal(c), 0.3)) + polygon([[150, 60], [166, 60], [164, 84], [152, 84]], c.p.accent)
    return backdrop(c, { ...o, back: 'factory' }) + rect(0, by, 320, 10, darken(c.p.mid, 0.4)) + rect(0, by + 10, 320, 40, darken(c.p.bg, 0.5)) +
      (c.detail >= 2 ? times(14, (i) => circle(i * 24 + 6, by + 5, 4, darken(c.p.mid, 0.6))) : '') + parts + arm + gears(c, o, darken(c.p.mid, 0.1))
  },
  // 7 半損壞
  (c, o) => {
    const cx = 160
    const w = c.r(110, 130)
    const h = c.r(90, 105)
    const hole = polygon([[cx + 6, 40], [cx + w / 2, 36], [cx + w / 2, 135], [cx + 20, 130], [cx + 36, 100], [cx + 14, 80]], darken(c.p.bg, 0.6))
    const wires = c.detail >= 2 ? times(c.ri(3, 6), () => line(`M${n(cx + c.r(10, 40))} ${n(c.r(50, 120))}q${n(c.r(10, 30))} ${n(c.r(-20, 20))} ${n(c.r(30, 50))} ${n(c.r(-10, 20))}`, c.choice([c.p2.a, c.p2.b, c.p.accent]), 1.6)) : ''
    return backdrop(c, o) + gears(c, o, darken(c.p.mid, 0.1)) + head(c, o, cx, 88, w, h) + hole + wires +
      (c.detail >= 3 ? times(c.ri(3, 6), () => polygon([[cx + c.r(20, 70), c.r(30, 80)], [cx + c.r(25, 80), c.r(20, 70)], [cx + c.r(20, 70), c.r(40, 90)]], c.p2.a)) : '')
  },
]

export const robot: MotifFn = (c) => {
  const o: Opts = {
    head: c.choice(['square', 'round', 'trapezoid'] as Head[]), eyes: c.choice(['one', 'two', 'three', 'bar'] as Eyes[]),
    antennas: c.ri(0, 3), screws: c.ri(0, 8), lines: c.ri(0, 3), gears: c.ri(0, 5), gearSize: c.r(10, 30),
    back: c.choice(['circuit', 'factory', 'stars'] as Back[]),
  }
  c.sig('scene', c.variant)
  c.sig('head', o.head)
  c.sig('eyes', o.eyes)
  c.sig('antennas', o.antennas)
  c.sig('screws', o.screws)
  c.sig('panelLines', o.lines)
  c.sig('gears', o.gears)
  c.sig('gearSize', sigBucket(o.gearSize, 10))
  c.sig('back', o.back)
  return scenes[c.variant](c, o)
}
