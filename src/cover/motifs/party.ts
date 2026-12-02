import { sigBucket, skyBg } from '../kit.ts'
import { starP } from '../props.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, polygon, rect, stars, times } from '../util.ts'

interface Opts { balloons: number; bsize: number; order: number; confetti: number; rays: number; spots: number; gifts: number }
type Scene = (c: DrawCtx, o: Opts) => string

const palette = (c: DrawCtx) => [c.p.accent, c.p2.a, c.p2.b, c.p2.c, lighten(c.p.accent, 0.5), '#e8c54a']
const colorAt = (c: DrawCtx, o: Opts, i: number) => palette(c)[(i * (o.order % 2 ? 2 : 1) + o.order) % 6]
const bg = (c: DrawCtx) => skyBg(c, darken(c.p.bg, 0.2), mix(c.p.mid, c.p.accent, 0.25))
const confetti = (c: DrawCtx, o: Opts, y0 = 0, y1 = 170) =>
  c.detail >= 1 ? times(Math.round(o.confetti * [0, 0.06, 0.18, 0.32, 0.5][c.detail]), (i) => {
    const x = c.r(0, 320)
    const y = c.r(y0, y1)
    return rect(x, y, c.r(3, 6), 2.4, colorAt(c, o, i), `transform="rotate(${n(c.r(0, 180))} ${n(x)} ${n(y)})"`)
  }) : ''
const balloon = (c: DrawCtx, x: number, y: number, r: number, col: string, stringTo: number): string =>
  line(`M${n(x)} ${n(y + r * 1.2)}Q${n(x + c.r(-8, 8))} ${n((y + stringTo) / 2)} ${n(x + c.r(-6, 6))} ${n(stringTo)}`, '#ddd', 0.9) +
  ellipse(x, y, r, r * 1.2, col) + polygon([[x, y + r * 1.2], [x - 3, y + r * 1.2 + 4], [x + 3, y + r * 1.2 + 4]], col) +
  (c.detail >= 2 ? ellipse(x - r * 0.35, y - r * 0.4, r * 0.18, r * 0.3, '#fff', 'opacity=".5"') : '')
const gift = (c: DrawCtx, x: number, y: number, w: number, h: number, col: string): string =>
  rect(x, y, w, h, col) + (c.detail >= 1 ? rect(x + w / 2 - 2.5, y, 5, h, '#fff', 'opacity=".8"') + rect(x, y + h * 0.35, w, 4, '#fff', 'opacity=".5"') : '') +
  (c.detail >= 2 ? path(`M${n(x + w / 2)} ${n(y)}q${n(-w * 0.3)} ${n(-h * 0.35)} ${n(-w * 0.2)} ${n(-h * 0.1)}M${n(x + w / 2)} ${n(y)}q${n(w * 0.3)} ${n(-h * 0.35)} ${n(w * 0.2)} ${n(-h * 0.1)}`, 'none', 'stroke="#fff" stroke-width="2"') : '')
const burst = (c: DrawCtx, x: number, y: number, r: number, rays: number, col: string) =>
  times(Math.min(rays, 5 + c.detail * 3), (i) => { const a = (Math.PI * 2 * i) / rays; return line(`M${n(x + Math.cos(a) * r * 0.3)} ${n(y + Math.sin(a) * r * 0.3)}L${n(x + Math.cos(a) * r)} ${n(y + Math.sin(a) * r)}`, col, 1.6, 'stroke-linecap="round"') }) +
  (c.detail >= 4 ? times(rays, (i) => { const a = (Math.PI * 2 * (i + 0.5)) / rays; return circle(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05, 1.8, '#fff') }) : '')

const scenes: Scene[] = [
  // 0 氣球束
  (c, o) => {
    const k = Math.min(o.balloons, c.detail + 2)
    const anchor = c.r(120, 200)
    return bg(c) + times(k, (i) => balloon(c, anchor + (i - k / 2) * c.r(22, 34), c.r(40, 90) + (i % 2) * c.r(10, 24), o.bsize * c.r(0.8, 1.15), colorAt(c, o, i), 165)) + confetti(c, o)
  },
  // 1 派對帽
  (c, o) => {
    const x = c.r(130, 190)
    const w = c.r(46, 62)
    const cone = polygon([[x - w, 150], [x, 150 - w * 2.3], [x + w, 150]], colorAt(c, o, 0))
    return bg(c) + cone + (c.detail >= 1 ? times(4, (i) => line(`M${n(x - w * (0.8 - i * 0.12))} ${n(144 - i * 22)}l${n(w * 0.5)} ${n(-w * 0.1)}`, '#fff', 3, 'opacity=".6"')) : '') + (c.detail >= 2 ? circle(x, 150 - w * 2.3, 10, colorAt(c, o, 2)) + ellipse(x, 150, w, 7, darken(colorAt(c, o, 0), 0.25)) : '') + confetti(c, o)
  },
  // 2 迪斯可球
  (c, o) => {
    const x = c.r(130, 190)
    const r = c.r(32, 48)
    const tiles = c.detail >= 1 ? times(Math.min(30, 8 + c.detail * 6), () => { const a = c.r(0, 6.28); const d = c.r(0, r * 0.85); return rect(x + Math.cos(a) * d - 3, 80 + Math.sin(a) * d - 3, 6, 6, c.choice([lighten(c.p.accent, 0.6), c.p2.c, '#fff']), 'opacity=".85"') }) : ''
    return bg(c) + line(`M${n(x)} 0V${n(80 - r)}`, '#ccc', 1.4) + circle(x, 80, r, mix(c.p.mid, '#ccd', 0.5)) + tiles + (c.detail >= 2 ? burst(c, x, 80, r * c.r(2, 3), o.rays, lighten(c.p.accent, 0.6)) : '') + confetti(c, o, 90)
  },
  // 3 彩帶與紙屑爆炸
  (c, o) => {
    const x = 160 + c.r(-30, 30)
    const popper = polygon([[x - 14, 178], [x + 14, 178], [x, 130]], colorAt(c, o, 1))
    return bg(c) + popper + (c.detail >= 1 ? times(Math.min(o.rays, c.detail * 4), (i) => path(`M${n(x)} 128Q${n(x + c.r(-120, 120))} ${n(c.r(20, 100))} ${n(x + c.r(-140, 140))} ${n(c.r(10, 90))}`, 'none', `stroke="${colorAt(c, o, i)}" stroke-width="2" opacity=".8"`)) : '') + confetti(c, o, 0, 130)
  },
  // 4 蛋糕與蠟燭
  (c, o) => {
    const x = 160
    const w = c.r(60, 84)
    const k = Math.min(o.balloons, c.detail + 3)
    return bg(c) + ellipse(x, 160, w + 20, 10, darken(c.p.bg, 0.4)) + rect(x - w, 110, w * 2, 48, colorAt(c, o, 0), 'rx="6"') + rect(x - w, 100, w * 2, 18, '#f6f1e2', 'rx="8"') +
      (c.detail >= 2 ? times(5, (i) => circle(x - w + 16 + (i * (w * 2 - 32)) / 4, 128, 4, colorAt(c, o, i + 2))) : '') +
      times(k, (i) => { const cx = x - w * 0.6 + (i * w * 1.2) / Math.max(1, k - 1); return rect(cx - 2, 80, 4, 20, colorAt(c, o, i + 1)) + (c.detail >= 1 ? path(`M${n(cx)} 70q4 6 0 12q-4 -6 0 -12z`, '#f6c445') : '') }) + confetti(c, o)
  },
  // 5 煙火
  (c, o) => skyBg(c, darken(c.p.bg, 0.5), c.p.bg) + (c.detail >= 1 ? stars(c.rnd, 6 + c.detail * 4, '#fff', 100) : '') + times(Math.min(o.spots + 1, c.detail + 1), (i) => burst(c, c.r(50, 270), c.r(30, 90), c.r(24, 50), o.rays, colorAt(c, o, i))) +
    (c.detail >= 2 ? polygon([[-5, 190], [-5, 160], [60, 150], [120, 162], [200, 148], [325, 160], [325, 190]], darken(c.p.bg, 0.6)) : '') + (c.detail >= 3 ? starP(c.r(40, 280), c.r(20, 60), 5, '#fff') : ''),
  // 6 舞台聚光燈
  (c, o) => {
    const k = Math.min(o.spots, c.detail + 1)
    return skyBg(c, darken(c.p.bg, 0.6), darken(c.p.bg, 0.3)) + times(k, (i) => {
      const x = k === 1 ? 160 : 60 + (i * 200) / (k - 1)
      const tx = x + c.r(-30, 30)
      return polygon([[x - 4, 0], [x + 4, 0], [tx + 60, 160], [tx - 60, 160]], colorAt(c, o, i), 'opacity=".25"') + ellipse(tx, 162, 60, 8, colorAt(c, o, i), 'opacity=".4"') + circle(x, 4, 7, '#eee')
    }) + rect(0, 160, 320, 30, darken(c.p.mid, 0.4)) + (c.detail >= 2 ? times(Math.min(o.balloons, 6), (i) => circle(30 + i * 52, 175, 5, '#000', 'opacity=".5"')) : '') + confetti(c, o)
  },
  // 7 禮物堆
  (c, o) => {
    const k = Math.min(o.gifts, c.detail * 2 + 2)
    return bg(c) + rect(0, 156, 320, 34, darken(c.p.mid, 0.35)) + times(k, (i) => {
      const w = c.r(34, 62)
      const h = c.r(28, 56)
      const row = i < 3 ? 0 : 1
      return gift(c, 40 + (i % 3) * c.r(70, 90) + (row ? 30 : 0), (row ? 156 - h - 48 : 156 - h), w, h, colorAt(c, o, i))
    }) + confetti(c, o)
  },
]

export const party: MotifFn = (c) => {
  const o: Opts = { balloons: c.ri(3, 8), bsize: c.r(12, 24), order: c.ri(0, 5), confetti: c.ri(40, 120), rays: c.ri(6, 16), spots: c.ri(1, 4), gifts: c.ri(2, 6) }
  c.sig('scene', c.variant)
  c.sig('balloons', o.balloons)
  c.sig('size', sigBucket(o.bsize, 4))
  c.sig('order', o.order)
  c.sig('confetti', sigBucket(o.confetti, 20))
  c.sig('rays', sigBucket(o.rays, 2))
  c.sig('spots', o.spots)
  c.sig('gifts', o.gifts)
  return scenes[c.variant](c, o)
}
