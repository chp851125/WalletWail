import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, rect, sky, times } from '../util.ts'

function barn(c: DrawCtx, x: number) {
  const { p, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 7 : 1)
  const wall = darken(p.accent, 0.3)
  let art = rect(x, 92, 76, 52, wall)
  art += polygon([[x - 6, 94], [x + 6, 72 + wob()], [x + 38, 58 + wob()], [x + 70, 72 + wob()], [x + 82, 94]], darken(p.mid, 0.45))
  const door = lighten(p.accent, 0.55)
  art += rect(x + 25, 112, 26, 32, darken(wall, 0.35))
  if (detail >= 1) art += line(`M${n(x + 25)} 112l26 32M${n(x + 51)} 112l-26 32M${n(x + 25)} 112h26v32h-26z`, door, 1.8)
  if (detail >= 2) art += rect(x + 31, 78, 14, 13, door) + line(`M${n(x + 38)} 78v13M${n(x + 31)} 84.5h14`, wall, 1)
  if (detail >= 3) art += line(`M${n(x - 6)} 94L${n(x + 6)} 72L${n(x + 38)} 58L${n(x + 70)} 72L${n(x + 82)} 94`, door, 2)
  if (detail >= 4) art += line(times(4, (i) => `M${n(x + [8, 17, 59, 68][i])} 96v48`), darken(wall, 0.2), 1)
  return art
}

function windmill(c: DrawCtx, x: number) {
  const { p, rnd, detail } = c
  let art = polygon([[x - 18, 144], [x - 9, 70], [x + 9, 70], [x + 18, 144]], lighten(p.mid, 0.5))
  if (detail >= 1) art += polygon([[x - 13, 72], [x, 56], [x + 13, 72]], darken(p.accent, 0.35))
  const blades = times(4, (i) =>
    `<g transform="rotate(${i * 90} ${n(x)} 70)">` +
    rect(x - 4, 26, 11, 40, darken(p.accent, 0.1)) +
    (detail >= 3 ? line(`M${n(x - 4)} 70V26M${n(x - 4)} 36h11M${n(x - 4)} 46h11M${n(x - 4)} 56h11`, darken(p.bg, 0.2), 1) : '') +
    '</g>')
  art += `<g transform="rotate(${n(between(rnd, 15, 75))} ${n(x)} 70)">${blades}</g>`
  art += circle(x, 70, 5, darken(p.bg, 0.3))
  if (detail >= 2) art += rect(x - 6, 126, 12, 18, darken(p.bg, 0.2)) + rect(x - 4, 92, 8, 9, p.accent)
  return art
}

export const farm: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 8 : 2)
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, lighten(p.mid, 0.35), lighten(p.accent, 0.55))
  const sunX = variant === 0 ? 258 : 55 + jitter(rnd, 15)
  art += circle(sunX, 36 + wob(), 19, lighten(p.accent, 0.2))
  if (detail >= 3) {
    art += times(3, () => {
      const x = between(fine, 40, 270)
      const y = between(fine, 18, 48)
      return circle(x, y, 9, '#fff', 'opacity=".75"') + circle(x + 11, y + 3, 7, '#fff', 'opacity=".75"') + circle(x - 11, y + 3, 6, '#fff', 'opacity=".75"')
    })
  }
  if (detail >= 2) art += path(`M-10 190V108Q60 ${n(72 + jitter(rnd, 14))} 150 106T330 96V190z`, mix(p.mid, p.accent, 0.25))
  art += path(`M-10 190V128Q90 ${n(100 + jitter(rnd, 12))} 180 128T330 120V190z`, p.mid)
  const x = [58, 190, 175][variant] + jitter(rnd, 14)
  if (variant === 2) art += windmill(c, x + 35)
  else art += barn(c, x)
  if (detail >= 2) {
    const sx = variant === 0 ? x + 90 : x - 42
    art += rect(sx, 80, 26, 64, lighten(p.mid, 0.4))
    art += path(`M${n(sx)} 82a13 13 0 0 1 26 0z`, darken(p.accent, 0.4))
    if (detail >= 3) art += line(times(4, (i) => `M${n(sx)} ${94 + i * 13}h26`), darken(p.mid, 0.25), 1.2)
  }
  art += path(`M-10 190V148Q80 ${n(136 + wob())} 170 146T330 140V190z`, darken(p.mid, 0.25))
  if (detail >= 1) {
    art += times(detail >= 3 ? 7 : 4, (i) =>
      line(`M${-30 + i * (detail >= 3 ? 55 : 95) + wob()} 190Q${60 + i * 38 + wob()} 158 ${150 + i * 12} 147`,
        i % 2 ? p.accent : darken(p.mid, 0.45), 6, 'opacity=".75"'))
  }
  if (detail >= 3) {
    art += line(`M0 154H320M0 162H320${times(15, (i) => `M${n(8 + i * 22 + wob())} 148v22`)}`, lighten(p.accent, 0.65), 2.5)
  }
  if (detail >= 4) {
    art += times(24, () => circle(fine() * 320, between(fine, 164, 178), between(fine, 1, 2.4), lighten(p.accent, between(fine, 0, 0.6))))
    art += times(3, (i) => line(`M${n(100 + i * 42 + jitter(fine, 14))} ${n(30 + jitter(fine, 12))}q5 -5 9 0q4 -5 9 0`, darken(p.bg, 0.2), 1.4))
  }
  return art
}
