import { sigBucket, skyBg } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, polygon, rect, times, xform } from '../util.ts'

type Plate = 'round' | 'square' | 'oval'
type Table = 'wood' | 'check' | 'plain'
interface Opts { top: number; plate: Plate; size: number; steam: number; table: Table; dots: number; angle: number }
type Scene = (c: DrawCtx, o: Opts) => string

const foodCol = (c: DrawCtx) => c.choice([c.p2.a, c.p2.b, c.p2.c, c.p.accent, '#e8c54a', '#d96a4a', '#8fc770'])
const cream = (c: DrawCtx) => mix('#f4ead2', c.p.accent, 0.08)
const tableBg = (c: DrawCtx, o: Opts) => {
  const base = mix(c.p.mid, c.p.bg, 0.4)
  let s = skyBg(c, c.p.bg, base)
  if (c.detail < 1) return s
  if (o.table === 'wood') s += times(6, (i) => rect(0, 90 + i * 16, 320, 1.4, darken(base, 0.4), 'opacity=".4"'))
  else if (o.table === 'check') s += times(8, (i) => rect(i * 44 - 10, 0, 22, 180, lighten(base, 0.25), 'opacity=".12"')) + times(5, (i) => rect(0, i * 40, 320, 20, lighten(base, 0.25), 'opacity=".1"'))
  return s
}
const steam = (c: DrawCtx, o: Opts, x: number, y: number) =>
  c.detail >= 2 ? times(Math.min(o.steam, 5), (i) => line(`M${n(x - 24 + i * 14)} ${n(y)}q-6 -10 0 -18t0 -18`, '#fff', 2, 'opacity=".4" stroke-linecap="round"')) : ''
const dots = (c: DrawCtx, o: Opts, x: number, y: number, w: number) =>
  c.detail >= 2 ? times(Math.min(o.dots, c.detail * 2), () => circle(x + c.r(-w, w), y + c.r(-w * 0.3, w * 0.3), c.r(1.2, 2.6), c.choice([c.p2.b, '#d33', '#7a4'] as string[]))) : ''
function plateShape(c: DrawCtx, o: Opts, x: number, y: number, w: number): string {
  const col = lighten(c.p.mid, 0.6)
  if (o.plate === 'square') return rect(x - w, y - w * 0.4, w * 2, w * 0.8, col, `rx="6" stroke="${c.p.accent}" stroke-width="2"`)
  const h = o.plate === 'oval' ? 0.38 : 0.5
  return ellipse(x, y, w, w * h, col, `stroke="${c.p.accent}" stroke-width="2"`) + (c.detail >= 2 ? ellipse(x, y, w * 0.78, w * h * 0.75, 'none', `stroke="${c.p.accent}" stroke-width=".8" opacity=".5"`) : '')
}
const bowl = (c: DrawCtx, x: number, y: number, w: number, fill: string) =>
  path(`M${n(x - w)} ${n(y)}h${n(w * 2)}a${n(w)} ${n(w * 0.85)} 0 0 1 ${n(-w * 2)} 0z`, fill, `stroke="${c.p.accent}" stroke-width="2"`)

const scenes: Scene[] = [
  // 0 拉麵碗
  (c, o) => {
    const x = 160 + c.r(-20, 20)
    const w = o.size
    return tableBg(c, o) + steam(c, o, x, 70) + ellipse(x, 100, w, w * 0.22, darken(c.p.mid, 0.2)) +
      (c.detail >= 1 ? times(Math.min(o.top, 5), (i) => line(`M${n(x - w * 0.6)} ${n(98 + i * 2)}q${n(w * 0.3)} -8 ${n(w * 0.6)} 0t${n(w * 0.6)} 0`, '#f0d98a', 2.4)) : '') +
      (c.detail >= 2 ? times(Math.min(o.top, 6), (i) => circle(x - w * 0.5 + (i * w) / 5 + c.r(-3, 3), 100 + c.r(-3, 3), c.r(5, 9), foodCol(c))) + circle(x + c.r(-10, 10), 97, 9, '#fff') + circle(x + c.r(-10, 10), 97, 4, '#e8a62a') : '') +
      bowl(c, x, 100, w, cream(c)) + (c.detail >= 3 ? line(`M${n(x - w * 0.9)} 112h${n(w * 1.8)}`, c.p2.b, 3) : '') + dots(c, o, x, 100, w * 0.6)
  },
  // 1 漢堡
  (c, o) => {
    const x = 160
    const w = o.size * 0.8
    const layers = Math.min(o.top, c.detail + 2)
    const items = [c.p2.c, '#c9473a', '#6a3a1f', '#f0c64a', '#8fc770', '#e88a3a', '#b6603a', '#e8d9a8']
    let s = tableBg(c, o) + plateShape(c, o, x, 150, w * 1.2)
    let y = 140
    s += path(`M${n(x - w)} ${y}h${n(w * 2)}v6a${n(w)} 6 0 0 1 ${n(-w * 2)} 0z`, '#d99a4a')
    for (let i = 0; i < layers; i++) {
      y -= 8
      s += rect(x - w * 1.02, y, w * 2.04, 8, items[(i + o.top) % items.length], 'rx="4"')
    }
    s += path(`M${n(x - w)} ${y}a${n(w)} ${n(w * 0.8)} 0 0 1 ${n(w * 2)} 0z`, '#e0a455') + (c.detail >= 2 ? times(c.ri(5, 9), () => ellipse(x + c.r(-w * 0.7, w * 0.7), y - c.r(6, w * 0.6), 2.2, 1.2, '#f6e8c0')) : '')
    return s + steam(c, o, x, y - w * 0.9) + dots(c, o, x, 150, w)
  },
  // 2 蛋糕切片
  (c, o) => {
    const x = c.r(140, 180)
    const w = o.size * 0.7
    const layers = Math.min(Math.max(2, o.top - 2), c.detail + 2)
    let s = tableBg(c, o) + plateShape(c, o, x, 140, w * 1.5)
    const h = 10 * layers
    s += polygon([[x - w, 138], [x + w, 120], [x + w, 120 - h], [x - w, 138 - h]], '#f4e3c0')
    for (let i = 0; i < layers; i++) s += polygon([[x - w, 138 - i * 10 - 6], [x + w, 120 - i * 10 - 6], [x + w, 120 - i * 10 - 3], [x - w, 138 - i * 10 - 3]], i % 2 ? c.p2.b : c.p2.a, 'opacity=".85"')
    s += polygon([[x - w, 138 - h], [x + w, 120 - h], [x + w * 0.2, 104 - h - 10]], lighten(c.p2.c, 0.5)) + (c.detail >= 2 ? circle(x + c.r(-w * 0.3, w * 0.3), 104 - h - 14, 6, '#d33') : '')
    return s + (c.detail >= 3 ? line(`M${n(x - w * 0.6)} ${n(130 - h)}q10 8 20 -2t20 -4`, '#fff', 2, 'opacity=".7"') : '') + dots(c, o, x, 140, w)
  },
  // 3 壽司拼盤
  (c, o) => {
    const k = Math.min(o.top, c.detail * 2 + 2)
    return tableBg(c, o) + ellipse(160, 112, 128, 52, darken(c.p.bg, 0.3)) + times(k, (i) => {
      const x = 56 + ((i % 4) * 210) / 3 + (i >= 4 ? 20 : 0)
      const y = i >= 4 ? 128 : 100
      const topc = foodCol(c)
      return ellipse(x, y + 4, 22, 10, '#f6f1e2') + (i % 3 === 2 && c.detail >= 1 ? rect(x - 18, y - 6, 36, 14, darken(c.p.bg, 0.5), 'rx="3"') : ellipse(x, y - 2, 24, 8, topc)) +
        (c.detail >= 3 ? line(`M${n(x - 12)} ${n(y - 2)}h24`, lighten(topc, 0.4), 1) : '')
    }) + (c.detail >= 2 ? circle(c.r(240, 280), 148, 8, '#7a4') + ellipse(c.r(40, 70), 150, 14, 4, c.p2.a) : '') + dots(c, o, 160, 150, 90)
  },
  // 4 披薩
  (c, o) => {
    const r = o.size * 0.95
    const cx = c.r(140, 180)
    const cy = 96
    const slice = c.detail >= 1 ? path(`M${n(cx)} ${n(cy)}L${n(cx + r * 0.7)} ${n(cy - r * 0.7)}A${n(r)} ${n(r)} 0 0 1 ${n(cx + r)} ${n(cy)}z`, 'none', `stroke="${darken(c.p.mid, 0.4)}" stroke-width="1.4" opacity=".6"`) : ''
    return tableBg(c, o) + circle(cx, cy, r * 1.1, darken(c.p.mid, 0.3)) + circle(cx, cy, r, '#e0a455') + circle(cx, cy, r * 0.88, '#d9a43a') + (c.detail >= 1 ? circle(cx, cy, r * 0.84, '#c9473a', 'opacity=".5"') : '') +
      (c.detail >= 2 ? times(Math.min(o.top * 2, 14), () => { const a = c.r(0, 6.28); const d = c.r(0, r * 0.75); return circle(cx + Math.cos(a) * d, cy + Math.sin(a) * d, c.r(4, 7), foodCol(c)) }) : '') + slice + steam(c, o, cx, cy - r)
  },
  // 5 火鍋
  (c, o) => {
    const x = 160
    const w = o.size * 1.1
    const half = c.detail >= 1
    return tableBg(c, o) + steam(c, o, x, 78) + ellipse(x, 108, w, w * 0.34, darken(c.p.bg, 0.45), `stroke="${c.p.accent}" stroke-width="3"`) + ellipse(x, 108, w * 0.9, w * 0.28, c.p2.a, 'opacity=".9"') +
      (half ? path(`M${n(x)} ${n(108 - w * 0.28)}Q${n(x + 8)} 108 ${n(x)} ${n(108 + w * 0.28)}`, 'none', `stroke="${cream(c)}" stroke-width="3"`) + ellipse(x + w * 0.45, 108, w * 0.4, w * 0.2, '#e8d9a8', 'opacity=".7"') : '') +
      (c.detail >= 2 ? times(Math.min(o.top + 1, 8), () => circle(x + c.r(-w * 0.8, w * 0.8), 108 + c.r(-8, 10), c.r(4, 8), foodCol(c))) : '') + (c.detail >= 3 ? rect(x - w * 0.2, 140, w * 0.4, 14, darken(c.p.bg, 0.5)) + circle(x, 150, 4, c.p2.b) : '')
  },
  // 6 冰淇淋
  (c, o) => {
    const x = 160 + c.r(-20, 20)
    const s = o.size / 40
    const k = Math.min(Math.max(1, Math.round(o.top / 3)), c.detail + 1)
    return tableBg(c, o) + xform(x, 160, s, c.r(-8, 8), polygon([[-16, -56], [16, -56], [0, 0]], '#e0a455') + (c.detail >= 1 ? line('M-12 -48l20 36M12 -48l-20 36M-14 -36h28', darken('#e0a455', 0.3), 1) : '') +
      times(k, (i) => circle(0 + (i % 2 ? 2 : -2), -62 - i * 22, 20 - i * 2, i % 2 ? c.p2.b : c.p2.a)) + (c.detail >= 2 ? circle(c.r(-6, 6), -62 - (k - 1) * 22 - 24, 5, '#d33') + times(6, () => rect(c.r(-14, 14), c.r(-70, -50) - (k - 1) * 10, 3, 1.4, '#fff')) : '')) + dots(c, o, x, 170, 80)
  },
  // 7 便當
  (c, o) => {
    const w = o.size * 1.3
    const cells = [[-w * 0.52, -24, w * 0.9, 56], [w * 0.4, -24, w * 0.6, 26], [w * 0.4, 8, w * 0.6, 24]]
    return tableBg(c, o) + xform(160, 100, 1, o.angle, rect(-w, -34, w * 2, 72, darken(c.p.bg, 0.35), `rx="8" stroke="${c.p.accent}" stroke-width="3"`) +
      cells.slice(0, c.detail === 0 ? 1 : 3).map(([cx, cy, cw, ch], i) => rect(cx, cy, cw, ch, i === 0 ? '#f6f1e2' : i === 1 ? c.p2.a : c.p2.c, 'rx="4"')).join('') +
      (c.detail >= 2 ? circle(-w * 0.07, 4, 6, c.p2.b) + times(Math.min(o.top, 6), (i) => circle(w * 0.5 + (i % 3) * 14, -12 + Math.floor(i / 3) * 34, c.r(3, 5), foodCol(c))) : '') + (c.detail >= 3 ? line(`M${n(-w * 0.9)} 30h${n(w * 0.3)}`, '#eee', 2) : ''))
  },
]

export const food: MotifFn = (c) => {
  const o: Opts = {
    top: c.ri(2, 8), plate: c.choice(['round', 'square', 'oval'] as Plate[]), size: c.r(48, 80), steam: c.ri(0, 5),
    table: c.choice(['wood', 'check', 'plain'] as Table[]), dots: c.ri(0, 6), angle: c.r(-12, 12),
  }
  c.sig('scene', c.variant)
  c.sig('toppings', o.top)
  c.sig('plate', o.plate)
  c.sig('size', sigBucket(o.size, 8))
  c.sig('steam', o.steam)
  c.sig('table', o.table)
  c.sig('dots', o.dots)
  c.sig('angle', sigBucket(o.angle, 6))
  return scenes[c.variant](c, o)
}
