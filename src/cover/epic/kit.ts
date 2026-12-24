// 3A 主視覺用的光影工具：大氣透視、體積光、霧、邊緣光與倒影，全部用漸層完成
import type { Rnd } from '../backdrops.ts'
import { circle, line, mix, n, path, rect } from '../util.ts'

export type Stop = [offset: number, color: string, opacity?: number]
export type Pt = [number, number]
export type FigureKind = 'cloak' | 'stand' | 'robe' | 'dress' | 'king'

const FIGURES: Record<FigureKind, string> = {
  cloak: 'M0 -100C8 -100 10 -93 8 -87C16 -83 18 -70 21 -50C25 -26 32 -12 42 -2C28 2 22 -4 14 0L-18 0C-17 -30 -21 -70 -8 -87C-10 -93 -8 -100 0 -100Z',
  stand: 'M0 -100C7 -100 8 -88 4 -85L11 -81C17 -70 16 -52 15 -40L11 -40L9 0L2 0L0 -38L-3 0L-10 0L-11 -40L-15 -40C-16 -52 -17 -70 -11 -81L-4 -85C-8 -88 -7 -100 0 -100Z',
  robe: 'M0 -100C3 -106 6 -103 4 -98C8 -94 6 -87 3 -85C12 -82 16 -72 26 -54L34 -44L20 -40L12 -52C14 -32 20 -14 30 0L-18 0C-14 -20 -13 -40 -11 -54L-20 -38L-32 -46C-22 -62 -16 -80 -4 -85C-14 -76 -24 -70 -36 -70C-22 -78 -12 -90 -6 -96C-5 -99 -3 -100 0 -100Z',
  dress: 'M0 -100C8 -100 9 -88 5 -84C12 -80 11 -70 9 -56C16 -36 24 -14 28 0L-26 0C-20 -16 -14 -36 -8 -56C-11 -68 -12 -80 -5 -84C-14 -78 -16 -66 -15 -58C-20 -72 -14 -98 0 -100Z',
  king: 'M-8 -108L-4 -103L0 -110L4 -103L8 -108L7 -98C9 -92 7 -87 5 -85C22 -82 24 -70 26 -52C30 -28 38 -10 48 0L-40 0C-30 -14 -28 -34 -26 -52C-24 -70 -22 -82 -5 -85C-7 -87 -9 -92 -7 -98Z',
}

export class Epic {
  private defs = ''
  private body = ''
  private ids = new Map<string, string>()
  readonly uid: string
  readonly rnd: Rnd

  constructor(uid: string, rnd: Rnd) {
    this.uid = uid
    this.rnd = rnd
  }

  r = (lo: number, hi: number) => lo + this.rnd() * (hi - lo)
  toString = () => `<defs>${this.defs}</defs>${this.body}`

  add(svg: string) {
    this.body += svg
    return this
  }

  private def(tag: string, attrs: string, stops: Stop[]): string {
    const inner = stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`).join('')
    const key = tag + attrs + inner
    let id = this.ids.get(key)
    if (!id) {
      id = `${this.uid}-e${this.ids.size}`
      this.ids.set(key, id)
      this.defs += `<${tag} id="${id}" ${attrs}>${inner}</${tag}>`
    }
    return `url(#${id})`
  }

  // 垂直（預設）或任意方向的線性漸層，座標為外框比例
  lin = (stops: Stop[], [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
    this.def('linearGradient', `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`, stops)
  rad = (stops: Stop[], cx = 0.5, cy = 0.5, r = 0.5) => this.def('radialGradient', `cx="${cx}" cy="${cy}" r="${r}"`, stops)
  v = (a: string, b: string) => this.lin([[0, a], [1, b]])

  sky(...stops: Stop[]) { return this.add(rect(0, 0, 320, 180, this.lin(stops))) }

  glow(x: number, y: number, rx: number, color: string, op = 0.8, ry = rx) {
    const fill = this.rad([[0, color, op], [0.35, color, n2(op * 0.5)], [1, color, 0]])
    return this.add(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"/>`)
  }

  mist(y: number, h: number, color: string, op = 0.6) {
    return this.add(rect(0, y - h / 2, 320, h, this.lin([[0, color, 0], [0.5, color, op], [1, color, 0]])))
  }

  orb(x: number, y: number, r: number, light: string, dark: string, lx = 0.32, ly = 0.3) {
    return this.add(circle(x, y, r, this.rad([[0, light], [0.45, mix(light, dark, 0.45)], [1, dark]], lx, ly, 0.78)))
  }

  // 依控制點產生帶碎形細節的稜線
  jag(ctrl: Pt[], rough: number, depth = 4): Pt[] {
    let pts = ctrl
    let amp = rough
    for (let k = 0; k < depth; k++) {
      const next: Pt[] = []
      pts.forEach((p, i) => {
        next.push(p)
        const q = pts[i + 1]
        if (q) next.push([(p[0] + q[0]) / 2 + this.r(-amp, amp) * 0.4, (p[1] + q[1]) / 2 + this.r(-amp, amp)])
      })
      pts = next
      amp *= 0.55
    }
    return pts
  }

  ridge(ctrl: Pt[], rough: number, fill: string, floor = 182) {
    return this.add(path(`${poly(this.jag(ctrl, rough))}L${ctrl[ctrl.length - 1][0]} ${floor}L${ctrl[0][0]} ${floor}Z`, fill))
  }

  // 有受光面、背光面與積雪的主峰
  peak(x: number, y: number, w: number, base: number, lit: string, shade: string, cap: string, side = 1) {
    const spine = this.jag([[x, y], [x + side * w * 0.06, y + (base - y) * 0.45], [x - side * w * 0.08, base]], 7)
    const outer = (s: number) => this.jag([[x + s * w, base], [x + s * w * 0.42, y + (base - y) * 0.52], [x, y]], 7)
    const [a, b] = [outer(-side), outer(side)]
    this.add(path(`${poly(a)}${poly(spine, 'L')}Z`, this.v(lit, mix(lit, shade, 0.6))) + path(`${poly(b)}${poly(spine, 'L')}Z`, this.v(shade, mix(shade, lit, 0.25))))
    for (let i = 0; i < 9; i++) {
      const t = 0.03 + i * 0.05
      const [px, py] = [x - side * w * t * this.r(0.1, 0.9), y + (base - y) * t]
      const len = (base - y) * this.r(0.12, 0.26)
      this.add(path(poly(this.jag([[px, py], [px - side * len * 0.35, py + len], [px + side * len * 0.12, py + len * 0.55]], 2, 2)) + 'Z', cap, `opacity="${n2(0.9 - i * 0.07)}"`))
    }
    return this
  }

  // 從光源射出的體積光
  shafts(x: number, y: number, from: number, to: number, count: number, len: number, color: string, op = 0.35) {
    const id = `${this.uid}-s${this.ids.size}`
    this.ids.set(id, id)
    this.defs += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(x)}" cy="${n(y)}" r="${n(len)}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
    let d = ''
    for (let i = 0; i < count; i++) {
      const a = ((from + ((to - from) * (i + this.r(0.1, 0.9))) / count) * Math.PI) / 180
      const w = this.r(0.012, 0.05)
      d += `M${n(x)} ${n(y)}L${n(x + Math.cos(a - w) * len)} ${n(y + Math.sin(a - w) * len)}L${n(x + Math.cos(a + w) * len)} ${n(y + Math.sin(a + w) * len)}Z`
    }
    return this.add(path(d, `url(#${id})`))
  }

  stars(count: number, maxY = 180, color = '#fff') {
    let out = ''
    for (let i = 0; i < count; i++) out += circle(this.r(0, 320), this.r(0, maxY), this.r(0.2, 0.9) ** 1.6, color, `opacity="${n2(this.r(0.25, 0.95))}"`)
    return this.add(out)
  }

  motes(count: number, color: string, [x0, y0, x1, y1] = [0, 0, 320, 180], size = 1.4) {
    for (let i = 0; i < count; i++) {
      const [x, y, s] = [this.r(x0, x1), this.r(y0, y1), this.r(0.3, size)]
      if (s > size * 0.75) this.glow(x, y, s * 5, color, 0.45)
      this.add(circle(x, y, s, color, `opacity="${n2(this.r(0.35, 0.95))}"`))
    }
    return this
  }

  // 雪、雨、灰燼的斜向短線
  streaks(count: number, color: string, dx: number, dy: number, op = 0.4, w = 0.6) {
    let d = ''
    for (let i = 0; i < count; i++) {
      const k = this.r(0.4, 1.2)
      d += `M${n(this.r(-10, 330))} ${n(this.r(-10, 180))}l${n(dx * k)} ${n(dy * k)}`
    }
    return this.add(line(d, color, w, `opacity="${op}"`))
  }

  clouds(y: number, size: number, least: number, top: string, bottom: string, op = 1) {
    let d = ''
    const count = Math.max(least, Math.ceil(440 / size))
    for (let i = 0; i < count; i++) {
      const [x, s] = [(i / (count - 1)) * 350 - 15 + this.r(-9, 9), size * this.r(0.55, 1.15)]
      d += blob(x, y + this.r(-size, size) * 0.25, s, s * 0.62)
    }
    return this.add(`<g opacity="${op}">${path(`${d}M-20 ${y}H340V${y + size * 1.2}H-20Z`, this.lin([[0, top], [0.55, bottom], [1, bottom, 0]]))}</g>`)
  }

  water(y: number, top: string, bottom: string, glintX?: number, glint = '#fff', spread = 1) {
    this.add(rect(0, y, 320, 181 - y, this.v(top, bottom)))
    if (glintX === undefined) return this
    let d = ''
    for (let i = 0; i < 70; i++) {
      const t = this.rnd() ** 1.4
      const [gy, w] = [y + 1 + t * (178 - y), 2 + t * 17 * this.rnd()]
      const gx = glintX + this.r(-1, 1) * (5 + t * 52) * spread
      d += `M${n(gx - w)} ${n(gy)}Q${n(gx)} ${n(gy - 0.5 - t)} ${n(gx + w)} ${n(gy)}Q${n(gx)} ${n(gy + 0.5 + t)} ${n(gx - w)} ${n(gy)}Z`
    }
    return this.add(path(d, glint, 'opacity=".62"'))
  }

  // 剪影城市，窗戶合成一條路徑
  city(x0: number, x1: number, base: number, lo: number, hi: number, fill: string, lit = '', density = 0.35, step = 11) {
    let [body, win] = ['', '']
    for (let x = x0; x < x1;) {
      const [w, h] = [this.r(step * 0.6, step * 1.5), this.r(lo, hi)]
      const y = base - h
      body += `M${n(x)} ${base}V${n(y)}`
      const kind = this.rnd()
      body += kind < 0.2 ? `L${n(x + w / 2)} ${n(y - w * 0.8)}L${n(x + w)} ${n(y)}` : kind < 0.45 ? `h${n(w * 0.4)}v${n(-h * 0.13)}h${n(w * 0.12)}v${n(h * 0.13)}H${n(x + w)}` : `H${n(x + w)}`
      body += `V${base}Z`
      if (lit) for (let wy = y + 3; wy < base - 2; wy += 3.4) for (let wx = x + 1.5; wx < x + w - 1.8; wx += 2.6) if (this.rnd() < density) win += `M${n(wx)} ${n(wy)}h1.3v1.7h-1.3z`
      x += w + this.r(-1, 1.6)
    }
    return this.add(path(body, fill) + (win ? path(win, lit) : ''))
  }

  // 尖塔群；heights 由左到右
  spires(x: number, base: number, w: number, heights: number[], fill: string, lit = '') {
    const step = w / heights.length
    let [d, win] = ['', '']
    heights.forEach((h, i) => {
      const [tx, tw] = [x - w / 2 + i * step, step * (h > 40 ? 0.72 : 0.94)]
      const cx = tx + step / 2
      const y = base - h
      const roof = tw * 1.7
      d += `M${n(cx - tw / 2)} ${base}V${n(y)}h${n(-tw * 0.1)}L${n(cx)} ${n(y - roof)}L${n(cx + tw * 0.6)} ${n(y)}h${n(-tw * 0.1)}V${base}ZM${n(cx - 0.3)} ${n(y - roof)}v${n(-tw * 0.5)}h.6v${n(tw * 0.5)}Z`
      for (let wy = y + 4; wy < base - 5; wy += 8) if (this.rnd() < 0.6) win += `M${n(cx - 0.8)} ${n(wy + 3)}v-2.2q.8 -1.4 1.6 0v2.2z`
    })
    return this.add(path(`${d}M${n(x - w / 2)} ${base}V${n(base - 14)}H${n(x + w / 2)}V${base}Z`, fill) + (lit ? path(win, lit) : ''))
  }

  // 飛簷樓閣
  pagoda(x: number, base: number, w: number, tiers: number, roof: string, wall: string, lit = '') {
    let y = base
    for (let i = 0; i < tiers; i++) {
      const k = w * (1 - i * (0.5 / tiers))
      const h = w * 0.24
      this.add(rect(x - k * 0.34, y - h, k * 0.68, h, wall))
      if (lit) for (let j = -2; j <= 2; j++) this.add(rect(x + j * k * 0.12 - k * 0.04, y - h * 0.78, k * 0.08, h * 0.62, lit))
      y -= h
      const e = w * 0.15
      this.add(path(`M${n(x - k * 0.56)} ${n(y - e * 0.5)}Q${n(x - k * 0.44)} ${n(y + e * 0.1)} ${n(x - k * 0.3)} ${n(y - e * 0.75)}L${n(x - k * 0.24)} ${n(y - e * 1.2)}H${n(x + k * 0.24)}L${n(x + k * 0.3)} ${n(y - e * 0.75)}Q${n(x + k * 0.44)} ${n(y + e * 0.1)} ${n(x + k * 0.56)} ${n(y - e * 0.5)}Q${n(x + k * 0.42)} ${n(y + e * 0.55)} ${n(x + k * 0.34)} ${n(y + e * 0.3)}H${n(x - k * 0.34)}Q${n(x - k * 0.42)} ${n(y + e * 0.55)} ${n(x - k * 0.56)} ${n(y - e * 0.5)}Z`, roof))
      y -= e
    }
    return this.add(path(`M${n(x)} ${n(y - w * 0.2)}l${n(w * 0.025)} ${n(w * 0.2)}h${n(-w * 0.05)}Z`, roof))
  }

  figure(kind: FigureKind, x: number, y: number, h: number, color: string, rim = '', flip = 1, extra = '') {
    const s = h / 100
    const at = (dx: number, c: string, more = '') => `<g transform="matrix(${n3(s * flip)} 0 0 ${n3(s)} ${n(x + dx)} ${n(y)})">${path(FIGURES[kind], c)}${more}</g>`
    return this.add((rim ? at(-0.8, rim) + at(0.8, rim) : '') + at(0, color, extra))
  }

  crowd(x0: number, x1: number, y: number, h: number, color: string, spears = 0.4, gap = 0.42) {
    let d = ''
    for (let x = x0; x < x1; x += h * gap * this.r(0.75, 1.3)) {
      const k = h * this.r(0.85, 1.1)
      d += blob(x, y - k, k * 0.13, k * 0.15) + `M${n(x - k * 0.24)} ${y + 2}Q${n(x - k * 0.24)} ${n(y - k * 0.8)} ${n(x)} ${n(y - k * 0.84)}Q${n(x + k * 0.24)} ${n(y - k * 0.8)} ${n(x + k * 0.24)} ${y + 2}Z`
      if (this.rnd() < spears) d += `M${n(x + k * 0.3)} ${y}V${n(y - k * 1.7)}l${n(k * 0.05)} ${n(-k * 0.2)}l${n(k * 0.05)} ${n(k * 0.2)}V${y}Z`
    }
    return this.add(path(d, color))
  }

  // 遞迴枝幹，粗細分批輸出
  tree(x: number, y: number, len: number, width: number, color: string, depth = 7, lean = -90, spread = 26, tips?: Pt[]) {
    const lines = new Map<number, string>()
    const grow = (px: number, py: number, a: number, l: number, w: number, d: number) => {
      const [qx, qy] = [px + Math.cos((a * Math.PI) / 180) * l, py + Math.sin((a * Math.PI) / 180) * l]
      const bend = this.r(-0.14, 0.14) * l
      const key = Math.round(w * 4) / 4
      lines.set(key, `${lines.get(key) ?? ''}M${n(px)} ${n(py)}Q${n((px + qx) / 2 + bend)} ${n((py + qy) / 2 - bend)} ${n(qx)} ${n(qy)}`)
      if (d === 0) { tips?.push([qx, qy]); return }
      const kids = d > 1 && this.rnd() < 0.35 ? 3 : 2
      for (let i = 0; i < kids; i++) grow(qx, qy, a + (i - (kids - 1) / 2) * spread * this.r(0.8, 1.7) + this.r(-6, 6), l * this.r(0.66, 0.86), w * 0.66, d - 1)
    }
    grow(x, y, lean, len, width, depth)
    return this.add([...lines].map(([w, d]) => line(d, color, Math.max(w, 0.4))).join(''))
  }

  // 主力艦：長楔形艦體、艦橋與舷窗
  warship(x: number, y: number, s: number, hull: string, dark: string, lamp: string, flip = 1, rot = 0) {
    let win = ''
    for (let i = 0; i < 34; i++) win += `M${n(this.r(-60, 40))} ${n(this.r(-3, 6))}h${n(this.r(0.8, 2.6))}v.8h-2z`
    return this.add(`<g transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${n3(s * flip)} ${n3(s)})">` +
      path('M92 2L40 -7L10 -9L4 -20L-14 -22L-18 -12L-58 -13L-66 -22L-76 -20L-74 -2L-80 4L-68 12L-20 14L48 8Z', hull) +
      path('M92 2L-74 -1L-80 4L-68 12L-20 14L48 8Z', dark) + path('M-18 -12L-14 -22L4 -20L10 -9ZM-2 -20L0 -34L1 -20ZM-8 -21L-7 -29L-6 -21ZM-50 12L-44 20L-24 18L-20 14Z', dark) +
      line('M40 -7L-58 -13M88 1L-72 -2', lamp, 0.5, 'opacity=".7"') + path(win, lamp) + `</g>`).glow(x - 78 * s * flip, y + 2 * s, 22 * s, lamp, 0.9)
  }

  vignette(op = 0.6, color = '#000', cx = 0.5, cy = 0.45) {
    return this.add(rect(0, 0, 320, 180, this.rad([[0.5, color, 0], [1, color, op]], cx, cy, 0.78)))
  }
}

const n2 = (x: number) => Math.round(x * 100) / 100
const n3 = (x: number) => Math.round(x * 1000) / 1000
export const poly = (pts: Pt[], first = 'M') => pts.map(([x, y], i) => `${i ? 'L' : first}${n(x)} ${n(y)}`).join('')
export const blob = (x: number, y: number, rx: number, ry = rx) => `M${n(x - rx)} ${n(y)}a${n(rx)} ${n(ry)} 0 1 1 ${n(rx * 2)} 0a${n(rx)} ${n(ry)} 0 1 1 ${n(-rx * 2)} 0Z`
export { circle, line, mix, n, path, rect }
