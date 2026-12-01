const ENTITIES: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}

export function esc(s: string): string {
  return s
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/[&<>"']/g, (c) => ENTITIES[c])
}

export function n(x: number): string {
  return Number.isFinite(x) ? String(Math.round(x * 10) / 10) : '0'
}

export const jitter = (rnd: () => number, amount: number) => (rnd() * 2 - 1) * amount

export const between = (rnd: () => number, min: number, max: number) => min + rnd() * (max - min)

export const pick = <T>(rnd: () => number, arr: readonly T[]): T =>
  arr[Math.floor(rnd() * arr.length)]

function channels(hex: string): number[] {
  const value = parseInt(hex.replace('#', ''), 16) || 0
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

export function mix(hexA: string, hexB: string, t: number): string {
  const a = channels(hexA)
  const b = channels(hexB)
  const out = a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0'))
  return `#${out.join('')}`
}

export const lighten = (hex: string, t: number) => mix(hex, '#ffffff', t)
export const darken = (hex: string, t: number) => mix(hex, '#000000', t)

export const poly = (points: [number, number][]) =>
  points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')

// extra 是原樣附加的屬性字串，例如 'opacity=".5"'
const attrs = (extra: string) => (extra ? ` ${extra}` : '')

export const rect = (x: number, y: number, w: number, h: number, fill: string, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${attrs(extra)}/>`

export const circle = (x: number, y: number, r: number, fill: string, extra = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${attrs(extra)}/>`

export const polygon = (points: [number, number][], fill: string, extra = '') =>
  `<polygon points="${poly(points)}" fill="${fill}"${attrs(extra)}/>`

export const path = (d: string, fill: string, extra = '') =>
  `<path d="${d}" fill="${fill}"${attrs(extra)}/>`

export const line = (d: string, color: string, width: number, extra = '') =>
  path(d, 'none', `stroke="${color}" stroke-width="${n(width)}"${attrs(extra)}`)

export const times = (count: number, fn: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => fn(i)).join('')

export function stars(rnd: () => number, count: number, color: string, maxY = 130): string {
  return times(count, () => {
    const x = rnd() * 320
    const y = rnd() * maxY
    const r = between(rnd, 0.4, 1.4)
    return circle(x, y, r, color, `opacity="${n(between(rnd, 0.4, 1))}"`)
  })
}

export function gradient(id: string, a: string, b: string, vertical: boolean): string {
  const dir = vertical ? 'x2="0" y2="1"' : 'x2="1" y2="0"'
  return `<defs><linearGradient id="${id}" x1="0" y1="0" ${dir}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`
}

export const sky = (id: string, top: string, bottom: string) =>
  gradient(id, top, bottom, true) + rect(0, 0, 320, 180, `url(#${id})`)

// 從 base 往下填滿的起伏稜線
export function ridge(
  rnd: () => number, base: number, amp: number, steps: number, fill: string,
): string {
  const points: [number, number][] = [[-10, 190]]
  for (let i = 0; i <= steps; i++) {
    const x = -10 + (340 * i) / steps
    points.push([x, base - (i % 2 === 1 ? amp : amp * 0.3) + jitter(rnd, amp * 0.5)])
  }
  points.push([330, 190])
  return polygon(points, fill)
}
