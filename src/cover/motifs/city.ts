import { celestial, clouds, common, sigBucket, skyBg } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, polygon, rect, times } from '../util.ts'

type Profile = 'even' | 'peaked' | 'ramp'
type Fore = 'bridge' | 'lamp' | 'car'
interface Opts { count: number; profile: Profile; antennas: number; signs: number; density: number; flyers: number; moon: boolean; fore: Fore }
type K = ReturnType<typeof common>
type Scene = (c: DrawCtx, k: K, o: Opts) => string

const neon = (c: DrawCtx) => c.choice([c.p.accent, c.p2.a, c.p2.b, c.p2.c])

function heightAt(o: Opts, t: number, lo: number, hi: number, c: DrawCtx): number {
  const shape = o.profile === 'peaked' ? 1 - Math.abs(t - 0.5) * 1.6 : o.profile === 'ramp' ? 0.35 + t * 0.65 : 0.7
  return lo + (hi - lo) * Math.min(1, Math.max(0.15, shape * c.r(0.7, 1.2)))
}

// 一排建築；window 為 true 時依細節等級畫窗
function skyline(c: DrawCtx, o: Opts, count: number, base: number, lo: number, hi: number, fill: string, lit: boolean): string {
  const total = Math.min(count, [3, 8, 12, 99, 99][c.detail])
  const w = 340 / total
  let s = ''
  for (let i = 0; i < total; i++) {
    const bw = w * c.r(0.85, 1.35)
    const x = -10 + i * w
    const h = heightAt(o, total === 1 ? 0.5 : i / (total - 1), lo, hi, c)
    s += rect(x, base - h, bw, h + 2, fill)
    if (c.detail >= 2 && c.chance(0.4)) s += rect(x + bw * 0.4, base - h - c.r(6, 14), 2, c.r(6, 14), fill)
    if (lit && c.detail >= 2) {
      const cols = Math.max(1, Math.floor(bw / 7))
      const rows = Math.max(1, Math.floor(h / 12))
      const cells = Math.min(cols * rows, Math.max(1, Math.floor([0, 0, 18, 36, 70][c.detail] / total)))
      for (let k = 0; k < cells; k++) {
        if (c.chance(o.density)) s += rect(x + 2 + (k % cols) * (bw - 4) / cols, base - h + 5 + Math.floor(k / cols) * 12, 3, 4, c.chance(0.2) ? c.p2.a : c.p.accent, 'opacity=".9"')
      }
    }
  }
  return s
}
const antennas = (c: DrawCtx, count: number, base: number, fill: string) =>
  c.detail >= 2 ? times(count, () => { const x = c.r(10, 310); const h = c.r(18, 40); return line(`M${n(x)} ${n(base - c.r(70, 110))}v${n(-h)}`, fill, 1.4) + circle(x, base - 110 - h + 40, 1.6, '#f55') }) : ''
const signs = (c: DrawCtx, count: number, y0: number, y1: number) =>
  c.detail >= 3 ? times(count, () => { const x = c.r(15, 290); const y = c.r(y0, y1); const col = neon(c); return rect(x - 2, y - 2, 22, 11, col, 'opacity=".25"') + rect(x, y, 18, 7, col) }) : ''
const flyer = (c: DrawCtx, x: number, y: number, s: number) =>
  polygon([[x - 9 * s, y], [x + 7 * s, y - 3 * s], [x + 12 * s, y], [x + 7 * s, y + 3 * s]], lighten(c.p.mid, 0.4)) + rect(x - 14 * s, y - 0.8 * s, 6 * s, 1.6 * s, c.p2.a, 'opacity=".8"')
const flyers = (c: DrawCtx, count: number, y0: number, y1: number) =>
  c.detail >= 1 ? times(count, () => flyer(c, c.r(20, 300), c.r(y0, y1), c.r(0.9, 1.7))) : ''
const road = (c: DrawCtx, y: number) => rect(0, y, 320, 190 - y, darken(c.p.bg, 0.55))
const foreground = (c: DrawCtx, f: Fore, y: number): string => {
  if (c.detail < 2) return ''
  if (f === 'lamp') {
    const x = c.r(20, 300)
    return line(`M${n(x)} ${y}V${n(y - 70)}h10`, '#111', 2.4) + circle(x + 10, y - 68, 5, c.p2.a) + circle(x + 10, y - 68, 14, c.p2.a, 'opacity=".2"')
  }
  if (f === 'car') {
    const x = c.r(40, 270)
    return rect(x, y + 6, 40, 9, darken(c.p.mid, 0.3)) + rect(x + 8, y, 22, 7, darken(c.p.mid, 0.2)) + circle(x + 9, y + 16, 4, '#111') + circle(x + 31, y + 16, 4, '#111') + rect(x + 38, y + 8, 4, 3, c.p2.a)
  }
  return rect(0, y + 8, 320, 5, '#111') + times(8, (i) => rect(i * 42 + 12, y - 4, 4, 12, '#111'))
}
const sky = (c: DrawCtx, night: boolean) => skyBg(c, night ? darken(c.p.bg, 0.3) : c.p.bg, night ? mix(c.p.mid, c.p2.c, 0.3) : mix(c.p.mid, c.p.accent, 0.5))
const hz = (c: DrawCtx) => mix(c.p.mid, c.p.bg, 0.55)

const scenes: Scene[] = [
  // 0 賽博夜景
  (c, _k, o) => sky(c, true) + (o.moon ? celestial(c, 'moon', c.r(50, 270), c.r(25, 45), c.r(12, 20)) : '') + flyers(c, o.flyers, 30, 80) +
    skyline(c, o, o.count, 150, 50, 125, hz(c), false) + antennas(c, o.antennas, 150, darken(c.p.bg, 0.6)) +
    skyline(c, o, o.count - 2, 175, 40, 105, darken(c.p.bg, 0.5), true) + signs(c, o.signs, 90, 150) + foreground(c, o.fore, 176),
  // 1 日落天際線
  (c, k, o) => sky(c, false) + celestial(c, 'sun', c.r(70, 250), c.r(85, 110), c.r(26, 40)) + clouds(c, k.cloudCount, 25, 80, lighten(c.p.accent, 0.4), 0.4) +
    skyline(c, o, o.count, 160, 40, 110, mix(c.p.mid, c.p.bg, 0.55), false) + skyline(c, o, o.count, 180, 30, 80, darken(c.p.bg, 0.45), true) +
    antennas(c, o.antennas, 160, darken(c.p.bg, 0.5)) + flyers(c, o.flyers, 40, 90) + foreground(c, o.fore, 178),
  // 2 雨夜街角
  (c, _k, o) => {
    const rain = c.detail >= 1 ? times(c.detail * 14 + 6, () => { const x = c.r(0, 330); const y = c.r(-10, 170); return line(`M${n(x)} ${n(y)}l-3 9`, lighten(c.p.mid, 0.5), 0.8, 'opacity=".5"') }) : ''
    const left = polygon([[-5, 0], [c.r(70, 110), 20], [c.r(70, 110), 150], [-5, 190]], darken(c.p.bg, 0.45))
    const right = polygon([[325, 0], [c.r(220, 255), 25], [c.r(220, 255), 150], [325, 190]], darken(c.p.bg, 0.55))
    return sky(c, true) + skyline(c, o, o.count, 140, 40, 100, hz(c), false) + left + right + road(c, 150) +
      (c.detail >= 2 ? ellipse(160, 168, c.r(60, 110), 5, c.p2.a, 'opacity=".2"') : '') + signs(c, o.signs, 40, 120) + foreground(c, 'lamp', 152) + rain
  },
  // 3 空中鳥瞰
  (c, _k, o) => {
    const cols = c.ri(5, 9)
    const rows = c.ri(3, 5)
    const cw = 320 / cols
    const rh = 180 / rows
    const blocks = times(cols * rows, (i) => {
      if (c.detail === 0 && i > 3) return ''
      const bx = (i % cols) * cw
      const by = Math.floor(i / cols) * rh
      return rect(bx + 5, by + 5, cw - 10, rh - 10, c.choice([darken(c.p.mid, 0.3), lighten(c.p.mid, 0.05), darken(c.p.bg, 0.2)])) +
        (c.detail >= 2 && c.chance(o.density) ? rect(bx + cw * 0.3, by + rh * 0.3, cw * 0.3, rh * 0.3, c.chance(0.3) ? c.p2.a : c.p.accent) : '')
    })
    return rect(0, 0, 320, 180, darken(c.p.bg, 0.5)) + blocks + (c.detail >= 3 ? line(`M0 ${n(c.r(60, 120))}Q160 ${n(c.r(20, 160))} 320 ${n(c.r(60, 120))}`, mix(c.p.bg, c.p2.c, 0.4), 8, 'opacity=".6"') : '') + flyers(c, o.flyers, 30, 150)
  },
  // 4 橋與河
  (c, k, o) => {
    const wy = c.r(120, 138)
    const span = polygon([[0, wy - 14], [320, wy - 14], [320, wy - 8], [0, wy - 8]], darken(c.p.bg, 0.5))
    const towerX = [c.r(60, 100), c.r(220, 260)]
    const cables = c.detail >= 2 ? towerX.map((x) => path(`M${n(x)} ${wy - 60}Q${n(x + 60)} ${wy - 20} ${n(x + 120)} ${wy - 14}M${n(x)} ${wy - 60}Q${n(x - 60)} ${wy - 20} ${n(x - 120)} ${wy - 14}`, 'none', `stroke="${darken(c.p.bg, 0.5)}" stroke-width="1.5"`)).join('') : ''
    const towers = towerX.map((x) => rect(x - 3, wy - 62, 6, 62, darken(c.p.bg, 0.5))).join('')
    return sky(c, k.kind !== 'sun') + (o.moon ? celestial(c, 'moon', c.r(40, 280), c.r(25, 45), c.r(12, 20)) : '') + skyline(c, o, o.count, wy, 30, 95, hz(c), true) +
      rect(0, wy, 320, 190 - wy, mix(c.p.bg, c.p.mid, 0.4)) + (c.detail >= 2 ? times(c.ri(4, 8), () => line(`M${n(c.r(0, 300))} ${n(c.r(wy + 6, 180))}h${n(c.r(16, 50))}`, neon(c), 1.2, 'opacity=".5"')) : '') + span + towers + cables
  },
  // 5 屋頂視角
  (c, k, o) => {
    const roofY = c.r(135, 150)
    const tank = rect(c.r(30, 80), roofY - 26, 22, 22, darken(c.p.mid, 0.3)) + polygon([[30, roofY - 26], [41, roofY - 34], [52, roofY - 26]], darken(c.p.mid, 0.4))
    return sky(c, k.kind !== 'sun') + (o.moon ? celestial(c, 'moon', c.r(180, 280), c.r(25, 45), c.r(12, 20)) : '') + skyline(c, o, o.count, 125, 30, 90, hz(c), true) +
      skyline(c, o, o.count - 3, 140, 25, 65, darken(c.p.mid, 0.4), true) + rect(0, roofY, 320, 190 - roofY, darken(c.p.bg, 0.55)) +
      (c.detail >= 2 ? tank + line(`M${n(c.r(200, 280))} ${roofY}V${roofY - 48}M${n(c.r(200, 280))} ${roofY}V${roofY - 30}`, '#111', 2) : '') + signs(c, Math.min(o.signs, 2), 80, 120) + flyers(c, o.flyers, 30, 70)
  },
  // 6 霓虹巷
  (c, _k, o) => {
    const vx = c.r(140, 180)
    const vy = c.r(70, 95)
    const wall = (sign: number) => polygon([[vx + sign * 6, vy - 30], [vx + sign * 6, vy + 30], [sign < 0 ? -5 : 325, 190], [sign < 0 ? -5 : 325, 0]], darken(c.p.bg, 0.35 + (sign > 0 ? 0.1 : 0)))
    const lights = c.detail >= 2 ? times(Math.max(2, o.signs), (i) => {
      const t = (i + 1) / (o.signs + 1)
      const side = i % 2 ? 1 : -1
      const col = neon(c)
      return rect(vx + side * (10 + t * 120), vy - 20 + t * 40, 8 + t * 24, 5 + t * 10, col) + rect(vx + side * (10 + t * 120) - 3, vy - 23 + t * 40, 14 + t * 30, 11 + t * 16, col, 'opacity=".2"')
    }) : ''
    return rect(0, 0, 320, 180, darken(c.p.bg, 0.5)) + wall(-1) + wall(1) + path(`M${vx - 6} ${vy + 30}L${vx + 6} ${vy + 30}L325 190L-5 190z`, darken(c.p.mid, 0.4)) +
      (c.detail >= 3 ? ellipse(vx, 170, c.r(40, 80), 6, c.p2.a, 'opacity=".2"') : '') + lights + (c.detail >= 1 ? rect(vx - 6, vy - 30, 12, 60, mix(c.p.mid, c.p2.c, 0.5)) : '') + flyers(c, Math.min(o.flyers, 2), 20, 50)
  },
  // 7 未來飛行器城
  (c, _k, o) => sky(c, true) + (o.moon ? celestial(c, 'moon', c.r(40, 280), c.r(22, 40), c.r(12, 20)) : '') +
    skyline(c, o, o.count, 160, 70, 140, hz(c), true) + antennas(c, o.antennas + 1, 160, darken(c.p.bg, 0.6)) +
    flyers(c, Math.max(2, o.flyers), 25, 110) + (c.detail >= 3 ? times(Math.max(2, o.flyers), () => { const y = c.r(25, 110); return line(`M${n(c.r(0, 150))} ${n(y)}H${n(c.r(160, 300))}`, c.p2.a, 0.8, 'opacity=".35"') }) : '') +
    skyline(c, o, o.count - 3, 182, 25, 70, darken(c.p.bg, 0.55), true),
]

export const city: MotifFn = (c) => {
  const k = common(c, undefined, false)
  const o: Opts = {
    count: c.ri(8, 20), profile: c.choice(['even', 'peaked', 'ramp'] as Profile[]), antennas: c.ri(0, 4), signs: c.ri(0, 5),
    density: c.r(0.3, 0.9), flyers: c.ri(0, 3), moon: c.chance(0.5), fore: c.choice(['bridge', 'lamp', 'car'] as Fore[]),
  }
  c.sig('buildings', o.count)
  c.sig('profile', o.profile)
  c.sig('antennas', o.antennas)
  c.sig('signs', o.signs)
  c.sig('density', sigBucket(o.density, 0.2))
  c.sig('flyers', o.flyers)
  c.sig('moon', o.moon)
  c.sig('fore', o.fore)
  return scenes[c.variant](c, k, o)
}
