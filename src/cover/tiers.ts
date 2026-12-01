import type { Tier } from '../data/types.ts'
import type { Detail, Palette } from './types.ts'
import { between, circle, gradient, lighten, line, n, polygon, rect, stars, times } from './util.ts'

const DETAIL: Record<Tier, Detail> = { E: 0, D: 1, C: 2, B: 3, A: 4 }

export interface TierLayers {
  detail: Detail
  defs: string
  under: string
  over: string
}

const frame = (inset: number, color: string, width: number, opacity: number) =>
  rect(inset, inset, 320 - inset * 2, 180 - inset * 2, 'none',
    `stroke="${color}" stroke-width="${width}" stroke-opacity="${opacity}"`)

const vignette = () =>
  [[44, 0.1], [26, 0.12], [12, 0.16]]
    .map(([width, opacity]) => frame(0, '#000', width, opacity))
    .join('')

const beams = (rnd: () => number, color: string) =>
  times(3, (i) => {
    const x = 20 + i * 95 + between(rnd, -20, 20)
    const w = between(rnd, 14, 34)
    return polygon([[x, 0], [x + w, 0], [x + w - 70, 180], [x - 90, 180]], color, 'opacity=".07"')
  })

const glow = (x: number, y: number, color: string) =>
  [46, 32, 20, 10].map((r) => circle(x, y, r, color, 'opacity=".06"')).join('')

const sparks = (rnd: () => number, count: number, color: string) =>
  times(count, () => {
    const x = between(rnd, 12, 308)
    const y = between(rnd, 12, 120)
    const r = between(rnd, 2, 4.5)
    const d = `M${n(x - r)} ${n(y)}H${n(x + r)}M${n(x)} ${n(y - r)}V${n(y + r)}`
    return line(d, color, 0.8, 'opacity=".8"')
  })

const corners = (color: string) =>
  [[1, 1, 0, 0], [-1, 1, 320, 0], [1, -1, 0, 180], [-1, -1, 320, 180]]
    .map(([sx, sy, x, y]) =>
      `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">` +
      line('M10 36V10H36M15 27V15H27', color, 1.6) +
      circle(10, 10, 2.6, color) + '</g>')
    .join('')

export function tierLayers(tier: Tier, p: Palette, uid: string, rnd: () => number): TierLayers {
  const detail = DETAIL[tier] ?? 0
  const defs: string[] = []
  const over: string[] = []
  let under = rect(0, 0, 320, 180, p.bg)

  if (detail >= 1) {
    defs.push(gradient(`${uid}-bg`, p.bg, p.mid, true))
    under = rect(0, 0, 320, 180, `url(#${uid}-bg)`)
  }
  if (detail >= 2) over.push(vignette())
  if (detail >= 3) {
    over.push(beams(rnd, lighten(p.accent, 0.4)), stars(rnd, detail === 4 ? 30 : 12, '#fff', 120))
  }
  if (detail === 4) {
    over.push(glow(between(rnd, 50, 270), between(rnd, 20, 60), lighten(p.accent, 0.3)))
    over.push(sparks(rnd, 8, lighten(p.accent, 0.6)))
    defs.push(gradient(`${uid}-metal`, p.accent, lighten(p.accent, 0.75), false))
    over.push(frame(3, `url(#${uid}-metal)`, 5, 1), frame(8, p.accent, 0.8, 0.6))
    over.push(corners(lighten(p.accent, 0.5)))
  } else if (detail === 3) {
    over.push(frame(4, p.accent, 1.5, 0.75), frame(8, p.accent, 0.7, 0.45))
  } else if (detail >= 1) {
    over.push(frame(5, p.accent, 1, 0.4))
  }

  return { detail, defs: defs.join(''), under, over: over.join('') }
}
