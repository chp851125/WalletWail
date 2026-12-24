// 物件與背景共用的向量中介格式：每種畫風各自決定怎麼畫，像素類畫風可直接點陣化
export type Shape = { role: string; d: string; w: number } // w > 0 為線條
export type Mat = [number, number, number, number, number, number]

const f = (x: number) => String(Math.round(x * 10) / 10)

export function ellipseD(x: number, y: number, rx: number, ry = rx): string {
  const kx = rx * 0.552
  const ky = ry * 0.552
  return `M${f(x - rx)} ${f(y)}C${f(x - rx)} ${f(y - ky)} ${f(x - kx)} ${f(y - ry)} ${f(x)} ${f(y - ry)}` +
    `C${f(x + kx)} ${f(y - ry)} ${f(x + rx)} ${f(y - ky)} ${f(x + rx)} ${f(y)}` +
    `C${f(x + rx)} ${f(y + ky)} ${f(x + kx)} ${f(y + ry)} ${f(x)} ${f(y + ry)}` +
    `C${f(x - kx)} ${f(y + ry)} ${f(x - rx)} ${f(y + ky)} ${f(x - rx)} ${f(y)}Z`
}

export function rectD(x: number, y: number, w: number, h: number, r = 0): string {
  const [x2, y2] = [x + w, y + h]
  if (r <= 0) return `M${f(x)} ${f(y)}L${f(x2)} ${f(y)}L${f(x2)} ${f(y2)}L${f(x)} ${f(y2)}Z`
  return `M${f(x + r)} ${f(y)}L${f(x2 - r)} ${f(y)}Q${f(x2)} ${f(y)} ${f(x2)} ${f(y + r)}L${f(x2)} ${f(y2 - r)}` +
    `Q${f(x2)} ${f(y2)} ${f(x2 - r)} ${f(y2)}L${f(x + r)} ${f(y2)}Q${f(x)} ${f(y2)} ${f(x)} ${f(y2 - r)}` +
    `L${f(x)} ${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`
}

export const polyD = (v: number[]) =>
  v.reduce((s, x, i) => s + (i % 2 ? ` ${f(x)}` : `${i ? 'L' : 'M'}${f(x)}`), '') + 'Z'

export const mirrorD = (d: string) => {
  let i = 0
  return d.replace(/[A-Z]|-?[\d.]+/g, (t) => {
    if (/[A-Z]/.test(t)) return t
    return ` ${i++ % 2 ? t : f(-Number(t))}`
  })
}

// 語法：「[*]角色 種類 參數」以分號分隔；* 為左右鏡射再畫一次
// o 橢圓 x y rx [ry]、r 矩形 x y w h [圓角]、p 多邊形、d 路徑、s 線條 寬度 路徑
export function parseShapes(source: string): Shape[] {
  return source.split(';').flatMap((part) => {
    const m = /^\s*(\*?)(\w)\s+([orpds])\s+(.+?)\s*$/.exec(part)
    if (!m) throw new Error(`圖形語法錯誤：「${part}」`)
    const [, mirror, role, kind, rest] = m
    let d = rest
    let w = 0
    if (kind === 's') {
      const at = rest.indexOf(' ')
      w = Number(rest.slice(0, at))
      d = rest.slice(at + 1)
    } else if (kind !== 'd') {
      const v = rest.split(/\s+/).map(Number)
      d = kind === 'o' ? ellipseD(v[0], v[1], v[2], v[3]) : kind === 'r' ? rectD(v[0], v[1], v[2], v[3], v[4]) : polyD(v)
    }
    const shape = { role, d, w }
    return mirror ? [shape, { role, d: mirrorD(d), w }] : [shape]
  })
}

export const matrix = (x: number, y: number, s: number, rot = 0, flip = 1, sy = s): Mat => {
  const a = (rot * Math.PI) / 180
  return [Math.cos(a) * s * flip, Math.sin(a) * s * flip, -Math.sin(a) * sy, Math.cos(a) * sy, x, y]
}

// 攤平成折線；曲線固定切段
export function flatten(d: string, m: Mat, steps = 6): [number, number][][] {
  const tokens = d.match(/[MLQCZ]|-?[\d.]+/g) ?? []
  const out: [number, number][][] = []
  let cur: [number, number][] = []
  let i = 0
  let cmd = ''
  let [px, py] = [0, 0]
  const num = () => Number(tokens[i++])
  const add = (x: number, y: number) => cur.push([m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]])
  while (i < tokens.length) {
    if (/[A-Z]/.test(tokens[i])) cmd = tokens[i++]
    if (cmd === 'Z') {
      if (cur.length) cur.push(cur[0])
      continue
    }
    if (cmd === 'M' || cmd === 'L') {
      if (cmd === 'M') out.push((cur = []))
      ;[px, py] = [num(), num()]
      add(px, py)
      if (cmd === 'M') cmd = 'L'
      continue
    }
    const c = cmd === 'Q' ? [num(), num(), num(), num()] : [num(), num(), num(), num(), num(), num()]
    for (let k = 1; k <= steps; k++) {
      const t = k / steps
      const u = 1 - t
      if (cmd === 'Q') {
        add(u * u * px + 2 * u * t * c[0] + t * t * c[2], u * u * py + 2 * u * t * c[1] + t * t * c[3])
      } else {
        const [b0, b1, b2, b3] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
        add(b0 * px + b1 * c[0] + b2 * c[2] + b3 * c[4], b0 * py + b1 * c[1] + b2 * c[3] + b3 * c[5])
      }
    }
    ;[px, py] = c.slice(-2)
  }
  return out
}
