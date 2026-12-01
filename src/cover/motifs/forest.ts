import type { MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, mix, polygon, rect, sky, times } from '../util.ts'

export const forest: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 7 : 1.2)
  const pine = (x: number, base: number, h: number, fill: string, layers: number) =>
    times(layers, (i) => {
      const top = base - h + (i * h * 0.55) / layers
      const half = h * (0.14 + (0.18 * (i + 1)) / layers)
      const bottom = top + (h * 0.8) / Math.max(layers - 0.5, 1)
      return polygon([[x - half, Math.min(bottom, base)], [x + wob(), top], [x + half, Math.min(bottom, base)]], fill)
    })
  const row = (count: number, base: number, min: number, max: number, fill: string) =>
    times(count, (i) =>
      pine((320 / count) * (i + 0.5) + jitter(rnd, 14), base + jitter(fine, 4),
        between(rnd, min, max), fill, detail >= 3 ? 3 : 2))

  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, p.bg, mix(p.mid, p.accent, variant === 2 ? 0.1 : 0.3))
  if (detail >= 2) {
    art += circle(variant === 1 ? 70 : 245, 40, 17, lighten(p.accent, 0.5), 'opacity=".85"')
  }
  if (detail >= 2) art += row(detail >= 4 ? 13 : 9, 124, 40, 68, mix(p.mid, p.bg, 0.25))
  if (detail >= 3) art += rect(0, 108, 320, 12, lighten(p.mid, 0.5), 'opacity=".25"')
  if (detail >= 1) art += row(detail >= 4 ? 9 : 6, 148, 55, 90, darken(p.mid, 0.3))
  if (detail >= 3) art += rect(0, 132, 320, 9, lighten(p.mid, 0.5), 'opacity=".2"')
  if (detail >= 2) {
    const from = variant === 1 ? 60 : 230
    art += times(detail, () => {
      const x = from + jitter(fine, 50)
      const end = x + (variant === 1 ? 60 : -60) + jitter(fine, 50)
      return polygon([[x, 0], [x + 12, 0], [end + 40, 165], [end, 165]], p.accent, 'opacity=".09"')
    })
  }
  art += rect(0, 155, 320, 25, darken(p.bg, 0.5))
  const dark = darken(p.bg, 0.4)
  art += pine(40 + wob(), 168, between(rnd, 115, 140), dark, detail >= 3 ? 4 : 2)
  art += pine(285 + wob(), 170, between(rnd, 100, 135), dark, detail >= 3 ? 4 : 2)
  if (variant === 2) {
    const x = 150 + jitter(rnd, 30)
    art += rect(x, 128, 52, 32, darken(p.mid, 0.55))
    art += polygon([[x - 8, 130], [x + 26, 104 + wob()], [x + 60, 130]], darken(p.accent, 0.45))
    art += rect(x + 9, 137, 12, 11, p.accent)
    if (detail >= 2) art += rect(x + 32, 139, 11, 21, darken(p.bg, 0.6))
    if (detail >= 3) {
      art += rect(x + 40, 106, 7, 16, darken(p.mid, 0.55)) + circle(x + 15, 142, 13, p.accent, 'opacity=".18"')
      art += times(4, (i) => circle(x + 46 + i * 5, 98 - i * 9, 3 + i, '#fff', 'opacity=".15"'))
    }
  } else if (detail >= 1) {
    art += pine(150 + variant * 40 + wob(), 172, between(rnd, 65, 85), dark, 3)
  }
  if (detail >= 4) {
    art += times(22, () =>
      circle(fine() * 320, between(fine, 80, 170), between(fine, 0.6, 1.6), lighten(p.accent, 0.4)))
    art += times(16, () => {
      const x = fine() * 320
      return polygon([[x - 3, 168], [x + jitter(fine, 3), 156], [x + 3, 168]], darken(p.mid, 0.55))
    })
  }
  return art
}
