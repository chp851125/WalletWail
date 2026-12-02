import { circle, n, path, polygon } from './util.ts'

export const heartD = (x: number, y: number, s: number) =>
  `M${n(x)} ${n(y + s * 0.9)}C${n(x - s * 1.7)} ${n(y - s * 0.1)} ${n(x - s * 0.85)} ${n(y - s * 1.25)} ${n(x)} ${n(y - s * 0.45)}C${n(x + s * 0.85)} ${n(y - s * 1.25)} ${n(x + s * 1.7)} ${n(y - s * 0.1)} ${n(x)} ${n(y + s * 0.9)}z`

export const heartP = (x: number, y: number, s: number, fill: string, extra = '') => path(heartD(x, y, s), fill, extra)

export function starP(x: number, y: number, r: number, fill: string, extra = ''): string {
  const pts: [number, number][] = []
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * i) / 5 - Math.PI / 2
    const rr = i % 2 ? r * 0.45 : r
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr])
  }
  return polygon(pts, fill, extra)
}

export const sparkleP = (x: number, y: number, r: number, color: string) =>
  path(`M${n(x)} ${n(y - r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x - r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - r)}z`, color)

export const glowDisc = (x: number, y: number, r: number, color: string, steps = 3) =>
  Array.from({ length: steps }, (_, i) => circle(x, y, r * (1 + i * 0.45), color, `opacity="${(0.16 - i * 0.04).toFixed(2)}"`)).join('')

export const crownP = (c: { p: { accent: string }; p2: { b: string }; detail: number }, x: number, y: number, w: number) =>
  polygon([[x - w / 2, y + w * 0.4], [x - w / 2, y - w * 0.1], [x - w / 4, y + w * 0.12], [x, y - w * 0.3], [x + w / 4, y + w * 0.12], [x + w / 2, y - w * 0.1], [x + w / 2, y + w * 0.4]], '#e0a431') +
  (c.detail >= 2 ? circle(x, y + w * 0.2, w * 0.06, c.p2.b) : '')
