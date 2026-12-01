import type { MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, path, polygon, rect, sky, stars, times } from '../util.ts'

export const spaceship: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 7 : 1.5)
  const hull = lighten(p.mid, 0.45)
  const px = variant === 1 ? 45 : 270
  const py = variant === 2 ? 140 : 35
  const pr = between(rnd, 34, 48)
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, darken(p.bg, 0.4), p.bg)
  if (detail >= 1) art += stars(fine, detail * 12, '#fff', 180)
  art += circle(px + wob(), py + wob(), pr, p.mid)
  if (detail >= 2) art += circle(px + 8, py + 8, pr * 0.75, darken(p.mid, 0.25), 'opacity=".7"')
  if (detail >= 3) {
    art += times(3, () =>
      circle(px + jitter(rnd, pr * 0.5), py + jitter(rnd, pr * 0.5), between(rnd, 3, 7), darken(p.mid, 0.4)))
  }
  if (detail >= 1) {
    art += `<ellipse cx="${px}" cy="${py}" rx="${Math.round(pr * 1.7)}" ry="${Math.round(pr * 0.32)}" fill="none" stroke="${p.accent}" stroke-width="3" opacity=".7" transform="rotate(-18 ${px} ${py})"/>`
  }
  if (detail >= 4) {
    art += circle(variant === 1 ? 280 : 50, 38, 9, mix(p.mid, p.accent, 0.5))
    art += times(5, () => {
      const x = between(fine, 20, 300)
      const y = between(fine, 10, 150)
      return line(`M${Math.round(x)} ${Math.round(y)}l-18 5`, '#fff', 0.8, 'opacity=".5"')
    })
  }

  const flip = variant === 1 ? ' translate(320 0) scale(-1 1)' : ''
  let ship = ''
  if (detail >= 1) {
    ship += [20, 13, 7].map((r) => circle(86 + wob(), 92, r, p.accent, 'opacity=".35"')).join('')
  }
  if (detail >= 3) {
    ship += times(3, (i) => line(`M${76 - i * 4} ${84 + i * 8}h${-between(fine, 24, 60)}`, p.accent, 2, 'opacity=".6"'))
  }
  const wing = variant === 2 ? 52 : 40
  ship += polygon([[130, 85], [108 + wob(), 92 - wing], [172, 82]], p.accent)
  ship += polygon([[130, 101], [108 + wob(), 92 + wing], [172, 103]], darken(p.accent, 0.25))
  ship += path(`M92 78Q170 ${62 + wob()} 246 92Q170 ${122 + wob()} 92 106z`, hull)
  ship += path(`M178 82Q206 ${74 + wob()} 224 88Q202 94 178 91z`, darken(p.bg, 0.2))
  if (detail >= 2) {
    ship += rect(84, 80, 12, 24, darken(hull, 0.45))
    ship += line('M100 98Q170 112 234 94', darken(hull, 0.3), 2)
  }
  if (detail >= 3) {
    ship += times(5, (i) => circle(120 + i * 11, 89, 2.2, p.accent))
    ship += line('M140 73v34M160 70v40', darken(hull, 0.25), 0.8)
  }
  if (detail >= 4) {
    if (variant === 2) ship += rect(110, 36, 44, 7, hull) + rect(110, 141, 44, 7, hull)
    ship += line('M184 82Q200 78 214 85', '#fff', 1.5, 'opacity=".8"')
    ship += circle(108, 92 - wing, 2.5, '#fff') + circle(108, 92 + wing, 2.5, '#fff')
    ship += line('M246 92h16', hull, 1.2)
  }
  const tilt = [-15, -15, -10][variant]
  return `${art}<g transform="${flip.trim()} rotate(${tilt} 160 92)">${ship}</g>`
}
