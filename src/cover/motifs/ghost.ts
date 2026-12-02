import { celestial, clouds, sigBucket, skyBg, waveBand } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, line, mix, n, path, polygon, rect, stars, times, xform } from '../util.ts'

type Expr = 'scared' | 'smile' | 'cry'
interface Opts { count: number; size: number; expr: Expr; alpha: number; moon: boolean; tree: boolean; fog: number; lantern: boolean; pumpkin: boolean }
type Scene = (c: DrawCtx, o: Opts) => string

const sheet = (c: DrawCtx) => mix('#f2f2ee', c.p.accent, 0.12)
const night = (c: DrawCtx, o: Opts) =>
  skyBg(c, darken(c.p.bg, 0.45), mix(c.p.mid, c.p.bg, 0.5)) + (c.detail >= 1 ? stars(c.rnd, 8 + c.detail * 5, '#fff', 100) : '') + (o.moon ? celestial(c, 'moon', c.r(40, 280), c.r(26, 55), c.r(14, 26)) : '')
const fog = (c: DrawCtx, o: Opts, y0: number) =>
  times(Math.min(o.fog, c.detail), (i) => ellipse(c.r(60, 260), y0 + i * c.r(8, 14), c.r(70, 140), c.r(6, 11), '#dfe8f0', `opacity="${n(c.r(0.15, 0.3))}"`))
const tree = (c: DrawCtx, x: number, base: number, h: number) =>
  line(`M${n(x)} ${n(base)}V${n(base - h)}M${n(x)} ${n(base - h * 0.6)}l${n(-h * 0.3)} ${n(-h * 0.25)}M${n(x)} ${n(base - h * 0.4)}l${n(h * 0.3)} ${n(-h * 0.3)}M${n(x)} ${n(base - h * 0.85)}l${n(h * 0.2)} ${n(-h * 0.15)}`, darken(c.p.bg, 0.6), 3, 'stroke-linecap="round"')
const stone = (c: DrawCtx, x: number, base: number) =>
  path(`M${n(x - 9)} ${n(base)}V${n(base - 18)}a9 9 0 0 1 18 0V${n(base)}z`, mix(c.p.mid, '#889', 0.5)) + (c.detail >= 2 ? line(`M${n(x)} ${n(base - 16)}v8M${n(x - 3)} ${n(base - 13)}h6`, darken(c.p.mid, 0.3), 1) : '')
const lantern = (c: DrawCtx, x: number, y: number) =>
  circle(x, y, 22, c.p2.a, 'opacity=".15"') + rect(x - 5, y - 6, 10, 14, c.p2.a, `stroke="#333" stroke-width="1.2"`) + line(`M${n(x)} ${n(y - 6)}v-8`, '#333', 1.2)
const pumpkin = (c: DrawCtx, x: number, y: number, r: number) =>
  ellipse(x, y, r, r * 0.8, '#e8812a') + (c.detail >= 1 ? ellipse(x - r * 0.45, y, r * 0.35, r * 0.75, darken('#e8812a', 0.12)) + ellipse(x + r * 0.45, y, r * 0.35, r * 0.75, darken('#e8812a', 0.12)) : '') + rect(x - 2, y - r * 0.95, 4, r * 0.3, '#5a7a2a') +
  (c.detail >= 2 ? polygon([[x - r * 0.5, y - 3], [x - r * 0.25, y - r * 0.35], [x - r * 0.05, y - 3]], '#2a1a08') + polygon([[x + r * 0.5, y - 3], [x + r * 0.25, y - r * 0.35], [x + r * 0.05, y - 3]], '#2a1a08') + path(`M${n(x - r * 0.45)} ${n(y + r * 0.2)}q${n(r * 0.45)} ${n(r * 0.45)} ${n(r * 0.9)} 0`, 'none', 'stroke="#2a1a08" stroke-width="2"') : '')

// 局部座標：底在 (0,0)，寬 ±22、高 ~50
function spirit(c: DrawCtx, o: Opts, s: number, op = o.alpha): string {
  const body = path('M-22 0V-30A22 22 0 0 1 22 -30V0l-8 -7l-7 7l-7 -7l-7 7l-7 -7z', sheet(c), `opacity="${n(op)}"`)
  if (c.detail < 1) return xform(0, 0, s, 0, body + circle(-8, -32, 3.5, '#222') + circle(8, -32, 3.5, '#222'))
  let face = ''
  if (o.expr === 'scared') face = ellipse(-8, -34, 3.4, 5, '#222') + ellipse(8, -34, 3.4, 5, '#222') + ellipse(0, -21, 4, 6, '#222')
  else if (o.expr === 'smile') face = path('M-11 -34q3 -5 6 0M5 -34q3 -5 6 0', 'none', 'stroke="#222" stroke-width="2"') + path('M-7 -24q7 8 14 0', 'none', 'stroke="#222" stroke-width="2"')
  else face = circle(-8, -34, 3, '#222') + circle(8, -34, 3, '#222') + path('M-6 -20q6 -6 12 0', 'none', 'stroke="#222" stroke-width="2"') + (c.detail >= 2 ? line('M-8 -30v14M8 -30v14', '#7cf', 1.2, 'opacity=".7"') : '')
  const arms = c.detail >= 3 ? path('M-22 -22q-12 -2 -14 6M22 -22q12 -2 14 6', 'none', `stroke="${sheet(c)}" stroke-width="5" stroke-linecap="round" opacity="${n(op)}"`) : ''
  return xform(0, 0, s, 0, body + face + arms + (c.detail >= 2 ? circle(-12, -42, 4, '#fff', 'opacity=".4"') : ''))
}
const at = (x: number, y: number, inner: string) => `<g transform="translate(${n(x)} ${n(y)})">${inner}</g>`

const scenes: Scene[] = [
  // 0 單隻幽靈
  (c, o) => night(c, o) + at(160 + c.r(-20, 20), c.r(130, 150), spirit(c, o, o.size * 2)) + fog(c, o, 150) + (o.pumpkin && c.detail >= 2 ? pumpkin(c, c.r(40, 90), 168, c.r(12, 18)) : '') + (o.tree && c.detail >= 1 ? tree(c, c.r(30, 70), 175, 90) : ''),
  // 1 幽靈群
  (c, o) => night(c, o) + times(Math.min(o.count, c.detail * 2 + 2), (i) => at(40 + (i * 240) / Math.max(1, o.count - 1) + c.r(-12, 12), c.r(90, 160), spirit(c, { ...o, expr: i % 3 === 0 ? o.expr : (['scared', 'smile', 'cry'] as Expr[])[i % 3] }, o.size * c.r(0.8, 1.5), c.r(0.45, 0.9)))) + fog(c, o, 160),
  // 2 鬼屋窗框
  (c, o) => {
    const fx = c.r(80, 120)
    return rect(0, 0, 320, 180, darken(c.p.bg, 0.5)) + rect(fx, 20, 320 - fx * 2, 130, mix(c.p.mid, c.p.accent, 0.25), `stroke="#2a1d14" stroke-width="8"`) +
      (c.detail >= 1 ? line(`M160 20V150M${fx} 85H${320 - fx}`, '#2a1d14', 5) : '') + (o.moon && c.detail >= 1 ? circle(c.r(130, 190), 50, 12, '#f4f1d8') : '') + at(160 + c.r(-30, 30), 150, spirit(c, o, o.size * 1.7)) + (c.detail >= 2 ? polygon([[0, 0], [60, 0], [0, 50]], '#fff', 'opacity=".12"') : '') + (c.detail >= 3 ? line('M10 10l50 40M310 10l-50 40', '#bbb', 0.8, 'opacity=".5"') : '')
  },
  // 3 墓園月夜
  (c, o) => night(c, o) + polygon([[-5, 190], [-5, 150], [100, 142], [220, 150], [325, 144], [325, 190]], darken(c.p.bg, 0.55)) + times(Math.min(o.count + 1, c.detail * 2 + 1), () => stone(c, c.r(20, 300), c.r(158, 176))) + (o.tree ? tree(c, c.r(30, 80), 160, 100) : '') + (o.lantern && c.detail >= 2 ? lantern(c, c.r(240, 290), 140) : '') + at(c.r(110, 220), 146, spirit(c, o, o.size * 1.5)) + fog(c, o, 160),
  // 4 提燈幽靈
  (c, o) => {
    const x = c.r(120, 200)
    return night(c, o) + lantern(c, x + 38, 108) + at(x, 140, spirit(c, o, o.size * 2)) + (c.detail >= 1 ? line(`M${n(x + 38)} 94V${n(c.r(70, 90))}`, '#333', 1) : '') + fog(c, o, 150) + (c.detail >= 2 ? times(5, () => circle(c.r(0, 320), c.r(80, 170), c.r(1, 2.2), c.p2.a, 'opacity=".6"')) : '')
  },
  // 5 幽靈與南瓜
  (c, o) => night(c, o) + rect(0, 150, 320, 40, darken(c.p.bg, 0.5)) + times(Math.min(o.count, c.detail + 1), (i) => pumpkin(c, 60 + i * c.r(80, 120), c.r(150, 164), c.r(16, 30))) + at(c.r(130, 210), 135, spirit(c, o, o.size * 1.8)) + (o.tree ? tree(c, c.r(260, 300), 160, 90) : '') + fog(c, o, 165),
  // 6 海上船長幽靈
  (c, o) => {
    const x = c.r(110, 210)
    const s = o.size * 1.4
    const hat = c.detail >= 1 ? at(x, 138, xform(0, 0, s, 0, polygon([[-18, -52], [18, -52], [10, -68], [-10, -68]], '#222') + rect(-24, -54, 48, 4, '#222') + (c.detail >= 3 ? circle(0, -58, 2.4, c.p2.a) : ''))) : ''
    return night(c, o) + clouds(c, 3, 15, 70, darken(c.p.mid, 0.2), 0.4) + waveBand(130, c.r(3, 7), c.r(24, 50) * (c.detail <= 1 ? 1.8 : 1), mix(c.p.mid, c.p.bg, 0.3)) + polygon([[x - 52, 128], [x + 52, 128], [x + 38, 144], [x - 44, 144]], darken(c.p.bg, 0.5)) + line(`M${n(x + 40)} 128V70`, '#222', 2) +
      (c.detail >= 1 ? polygon([[x + 42, 74], [x + 42, 120], [x + 76, 120]], '#ccd', 'opacity=".6"') : '') + at(x, 138, spirit(c, o, s)) + hat + waveBand(144, c.r(3, 7), c.r(24, 50) * (c.detail <= 1 ? 1.8 : 1), darken(c.p.bg, 0.35))
  },
  // 7 幽靈圖書館
  (c, o) => {
    const shelf = (x: number, w: number) => rect(x, 20, w, 140, darken(c.p.mid, 0.45)) + (c.detail >= 1 ? times(Math.min(4, c.detail + 1), (r) => times(2 + c.detail * 2, (i) => rect(x + 3 + (i * (w - 6)) / (2 + c.detail * 2), 26 + r * 30, (w - 6) / (2 + c.detail * 2) - 1.5, c.r(16, 26), c.choice([c.p2.a, c.p2.b, c.p.accent, c.p2.c] as string[])))) : '')
    return rect(0, 0, 320, 180, darken(c.p.bg, 0.45)) + shelf(0, 90) + shelf(230, 90) + rect(0, 160, 320, 30, darken(c.p.mid, 0.55)) + (c.detail >= 2 ? circle(c.r(120, 200), 40, 30, c.p2.a, 'opacity=".1"') : '') +
      times(Math.min(o.count, c.detail + 1), (i) => at(150 + (i - o.count / 2) * c.r(40, 56), c.r(120, 150), spirit(c, o, o.size * c.r(1.2, 1.7), c.r(0.5, 0.9)))) + (c.detail >= 3 ? rect(c.r(110, 190), c.r(60, 100), 12, 16, c.p2.b, `transform="rotate(${n(c.r(-20, 20))})"`) : '')
  },
]

export const ghost: MotifFn = (c) => {
  const o: Opts = {
    count: c.ri(1, 6), size: c.r(0.9, 1.4), expr: c.choice(['scared', 'smile', 'cry'] as Expr[]), alpha: c.r(0.55, 0.95), moon: c.chance(0.7), tree: c.chance(0.5),
    fog: c.ri(0, 3), lantern: c.chance(0.5), pumpkin: c.chance(0.5),
  }
  c.sig('scene', c.variant)
  c.sig('count', o.count)
  c.sig('size', sigBucket(o.size, 0.2))
  c.sig('expr', o.expr)
  c.sig('alpha', sigBucket(o.alpha, 0.1))
  c.sig('moon', o.moon)
  c.sig('tree', o.tree)
  c.sig('fog', o.fog)
  c.sig('lantern', o.lantern)
  return scenes[c.variant](c, o)
}
