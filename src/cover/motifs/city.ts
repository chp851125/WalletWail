import type { MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, rect, sky, stars, times } from '../util.ts'

export const city: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 7 : 1)
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, p.bg, mix(p.bg, p.mid, 0.8))
  if (detail >= 3 && variant !== 2) art += stars(fine, 18, '#fff', 60)
  if (detail >= 2) art += circle(variant === 1 ? 62 : 262, 34, 15, lighten(p.accent, 0.55))
  if (detail >= 2) {
    art += times(10, (i) => {
      const h = between(rnd, 40, 85)
      return rect(i * 33 - 4, 140 - h, 28, h, mix(p.mid, p.bg, 0.45))
    })
  }
  const front = darken(p.bg, 0.35)
  const count = detail >= 1 ? 8 : 3
  const width = 320 / count
  let windows = ''
  art += times(count, (i) => {
    const w = width - between(rnd, 3, 9)
    const h = between(rnd, 40, 92)
    const x = i * width + 2 + wob()
    const top = 146 - h + wob()
    if (detail >= 2) {
      const gap = detail >= 4 ? 10 : 14
      for (let y = top + 6; y < 136; y += gap) {
        for (let wx = x + 4; wx < x + w - 6; wx += 10) {
          if (fine() > (detail >= 3 ? 0.55 : 0.7)) {
            windows += `M${n(wx)} ${n(y)}h4v5h-4z`
          }
        }
      }
    }
    return rect(x, top, w, 190 - top, front)
  })
  if (windows) art += path(windows, p.accent)
  if (detail >= 4) {
    art += path(times(26, () => `M${n(fine() * 310)} ${n(between(fine, 90, 134))}h3v4h-3z`), p.mid)
  }
  const tx = [215, 100, 160][variant] + jitter(rnd, 15)
  art += polygon([[tx - 17, 146], [tx - 9 + wob(), 44], [tx + 9 + wob(), 44], [tx + 17, 146]], darken(p.mid, 0.45))
  art += line(`M${n(tx)} 44V16`, p.accent, 2)
  if (detail >= 1) art += circle(tx, 15, 3, p.accent) + rect(tx - 14, 56, 28, 7, p.accent)
  if (detail >= 4) art += circle(tx, 15, 9, p.accent, 'opacity=".25"') + line(`M${n(tx - 7)} 24h14M${n(tx - 5)} 32h10`, p.accent, 1)
  if (detail >= 2) {
    art += times(detail - 1, (i) => {
      const x = 22 + i * 96 + jitter(rnd, 18)
      const y = between(rnd, 90, 118)
      const sign = rect(x, y, 36, 13, 'none', `stroke="${p.accent}" stroke-width="2"`)
      return sign + rect(x + 5, y + 4, 26, 5, i % 2 ? p.mid : p.accent, 'opacity=".85"')
    })
  }
  art += rect(0, 146, 320, 34, darken(p.bg, 0.65))
  if (detail >= 1) {
    const vx = 160 + [-30, 30, 0][variant]
    art += line(`M${vx} 146L${vx - 150} 180M${vx} 146L${vx + 150} 180`, p.mid, 1.5)
    if (detail >= 3) art += line(`M${vx} 148V180`, p.accent, 3, 'stroke-dasharray="4 6"')
    if (detail >= 4) art += line(`M0 147H320M${vx} 146L${vx - 70} 180M${vx} 146L${vx + 70} 180`, p.accent, 0.7, 'opacity=".6"')
  }
  if (variant === 2 && detail >= 1) {
    const rain = times(detail * 12, () => `M${n(fine() * 330)} ${n(fine() * 165)}l-4 12`)
    art += line(rain, lighten(p.mid, 0.6), 0.8, 'opacity=".55"')
  }
  return art
}
