import type { MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, rect, sky, times } from '../util.ts'

function gear(x: number, y: number, r: number, teeth: number, fill: string, hole: string) {
  const points = Array.from({ length: teeth * 4 }, (_, i) => {
    const angle = (i / (teeth * 4)) * Math.PI * 2
    const radius = i % 4 < 2 ? r : r * 0.78
    return `${n(x + Math.cos(angle) * radius)} ${n(y + Math.sin(angle) * radius)}`
  })
  return path(`M${points.join('L')}z`, fill) + circle(x, y, r * 0.3, hole)
}

export const robot: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 7 : 1)
  const metal = lighten(p.mid, 0.2)
  const dark = darken(p.mid, 0.45)
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, p.bg, darken(p.bg, 0.45))
  if (detail >= 2) {
    const traces = times(detail * 4, () => {
      const x = fine() * 320
      const y = fine() * 170
      const dx = jitter(fine, 50)
      return `M${n(x)} ${n(y)}h${n(dx)}v${n(jitter(fine, 28))}`
    })
    art += line(traces, p.mid, 1, 'opacity=".55"')
    if (detail >= 4) art += times(16, () => circle(fine() * 320, fine() * 170, 1.8, p.accent, 'opacity=".7"'))
    art += gear(38 + jitter(rnd, 10), 42, 26, 9, darken(p.mid, 0.25), p.bg)
  }
  if (detail >= 3) art += gear(286 + jitter(rnd, 10), 124, 34, 11, darken(p.mid, 0.3), p.bg)
  if (detail >= 4) art += gear(276, 34, 15, 8, dark, p.bg)

  const w = [118, 104, 132][variant]
  const h = [96, 104, 86][variant]
  const x = 160 - w / 2 + wob()
  const y = 46 + (104 - h) / 2 + wob()
  const radius = [20, 46, 8][variant]
  if (detail >= 2) art += rect(130, y + h - 4, 60, 32, dark) + rect(88, y + h + 20, 144, 50, darken(metal, 0.35), 'rx="18"')
  if (variant === 2) {
    art += line(`M${n(x + 24)} ${n(y)}L${n(x + 10)} ${n(y - 24)}M${n(x + w - 24)} ${n(y)}L${n(x + w - 10)} ${n(y - 24)}`, metal, 4)
    art += circle(x + 10, y - 24, 5, p.accent) + circle(x + w - 10, y - 24, 5, p.accent)
  } else {
    art += line(`M160 ${n(y)}v-22`, metal, 4) + circle(160 + wob(), y - 24, 7, p.accent)
  }
  if (detail >= 1) art += rect(x - 13, y + h * 0.3, 15, h * 0.4, dark, 'rx="4"') + rect(x + w - 2, y + h * 0.3, 15, h * 0.4, dark, 'rx="4"')
  art += rect(x, y, w, h, metal, `rx="${radius}"`)
  if (detail >= 2) art += rect(x + 12, y + 20, w - 24, 34, darken(p.bg, 0.35), 'rx="12"')
  const eyeY = y + 37
  const eye = (ex: number) => {
    let e = detail >= 1 ? circle(ex, eyeY, 16, p.accent, 'opacity=".25"') : ''
    e += variant === 2 ? rect(ex - 10, eyeY - 5, 20, 10, p.accent) : circle(ex + wob(), eyeY, 9, p.accent)
    if (detail >= 3) e += circle(ex - 3, eyeY - 3, 2.5, '#fff')
    return e
  }
  art += variant === 1 && between(rnd, 0, 1) > 0.5
    ? circle(160, eyeY, 19, p.accent, 'opacity=".3"') + circle(160, eyeY, 13, p.accent) + circle(155, eyeY - 4, 3, '#fff')
    : eye(160 - 24) + eye(160 + 24)
  if (detail >= 1) {
    art += rect(136, y + h - 24, 48, 12, dark, 'rx="3"')
    if (detail >= 3) art += line(times(5, (i) => `M${144 + i * 8} ${n(y + h - 23)}v10`), p.accent, 1.5)
  }
  if (detail >= 3) {
    art += line(`M160 ${n(y + 1)}v18M${n(x + 3)} ${n(y + h - 32)}h${w - 6}`, dark, 1.2)
    art += [[x + 12, y + 11], [x + w - 12, y + 11], [x + 12, y + h - 11], [x + w - 12, y + h - 11]]
      .map(([sx, sy]) => circle(sx, sy, 3.2, dark) + line(`M${n(sx - 2)} ${n(sy)}h4`, metal, 1))
      .join('')
  }
  if (detail >= 4) {
    art += line(`M${n(x + 8)} ${n(y + h * 0.35)}q-3 ${n(h * 0.3)} 6 ${n(h * 0.45)}`, '#fff', 2.5, 'opacity=".45"')
    art += times(3, (i) => circle(142 + i * 18, y + h + 38, 5, i === 1 ? p.accent : mix(p.accent, p.bg, 0.5)))
    art += line(`M104 ${n(y + h + 28)}h22M194 ${n(y + h + 28)}h22`, p.accent, 2)
  }
  return art
}
