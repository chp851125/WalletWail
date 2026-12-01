import type { MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, ridge, sky, times } from '../util.ts'

export const dragon: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 8 : 1.5)
  const hide = darken(p.mid, 0.25)
  const fire = mix(p.accent, '#ff4a1c', 0.4)
  const sx = variant === 2 ? 160 : 90 + jitter(rnd, 20)
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, p.bg, mix(p.bg, fire, 0.55))
  if (detail >= 2) {
    art += [100, 70, 44, 22].slice(0, detail).map((r) => circle(sx, 78, r, fire, 'opacity=".16"')).join('')
  }
  if (detail >= 2) art += ridge(rnd, 148, 34, 9, darken(mix(p.bg, p.mid, 0.4), 0.2))

  const lift = jitter(rnd, 12)
  const wing = (dx: number, scale: number, fill: string) => {
    const pt = (x: number, y: number): [number, number] =>
      [150 + dx + (x - 150) * scale + wob(), 95 + (y - 95) * scale + wob()]
    let w = polygon([pt(150, 98), pt(88, 24 + lift), pt(106, 62), pt(70, 66), pt(108, 82), pt(84, 100), pt(122, 98), pt(124, 112)], fill)
    if (detail >= 3) {
      const [ox, oy] = pt(150, 98)
      const bones = [pt(88, 24 + lift), pt(70, 66), pt(84, 100)]
        .map(([x, y]) => `M${n(ox)} ${n(oy)}L${n(x)} ${n(y)}`).join('')
      w += line(bones, lighten(fill, 0.3), 1.5)
    }
    return w
  }
  let beast = ''
  if (detail >= 1) beast += wing(variant === 1 ? 18 : 42, 0.85, darken(p.accent, 0.45))
  const bend = variant === 1 ? -24 : 20
  const body = `M42 ${n(142 + wob())}C76 ${n(175 + bend * 0.3)} 112 ${n(148 + wob())} 130 120S186 ${n(92 + bend)} 206 108S242 ${n(100 + wob())} 232 70`
  beast += line(body, hide, 22, 'stroke-linecap="round"')
  if (detail >= 2) beast += line(body, mix(hide, p.accent, 0.45), 14, 'stroke-dasharray="3 5"')
  if (detail >= 4) beast += line(body, lighten(p.mid, 0.35), 3, 'stroke-dasharray="1 7" opacity=".8"')
  beast += path(`M44 142L${n(18 + wob())} 126l6 18-14 12z`, p.accent)
  if (detail >= 3) {
    beast += [[116, 128], [148, 100], [178, 94], [226, 94]]
      .map(([x, y]) => polygon([[x - 7, y - 4], [x + wob(), y - 22], [x + 5, y - 7]], p.accent)).join('')
  }
  beast += wing(0, 1, p.accent)
  beast += path(`M220 76Q214 48 240 44L276 ${n(58 + wob())}L280 68L248 70L272 80Q244 92 220 76z`, hide)
  beast += polygon([[228, 52], [208 + wob(), 26], [240, 45]], lighten(p.accent, 0.5))
  if (detail >= 1) beast += polygon([[240, 46], [234 + wob(), 20], [251, 48]], lighten(p.accent, 0.35))
  if (detail >= 2) beast += circle(245, 58, 7, p.accent, 'opacity=".35"')
  beast += circle(245, 58, 3.2, lighten(p.accent, 0.7))
  if (detail >= 4) {
    beast += polygon([[258, 69], [261, 76], [265, 69]], '#fff') + circle(272, 61, 1.5, '#000')
    beast += line('M130 128l-8 18-8 2M196 112l6 22 10 3', hide, 6, 'stroke-linecap="round"')
  }
  if (variant === 2 && detail >= 1) {
    beast += path(`M272 74Q292 66 ${n(318 + wob())} 78Q298 82 312 100Q288 92 276 82z`, fire, 'opacity=".9"')
    if (detail >= 3) beast += path('M274 76Q288 74 300 82Q286 82 276 80z', lighten(p.accent, 0.6))
  }
  art += variant === 1 ? `<g transform="translate(320 0) scale(-1 1)">${beast}</g>` : beast
  if (detail >= 1) art += ridge(rnd, 172, 20, 11, darken(p.bg, 0.65))
  if (detail >= 3) {
    art += times(detail * 7, () =>
      circle(fine() * 320, between(fine, 20, 170), between(fine, 0.6, 2), lighten(fire, 0.35), 'opacity=".8"'))
  }
  return art
}
