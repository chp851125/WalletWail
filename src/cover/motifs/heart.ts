import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, gradient, jitter, lighten, line, mix, n, path, polygon, sky, times } from '../util.ts'

const shape = (x: number, y: number, s: number) =>
  `M${n(x)} ${n(y + s * 0.9)}C${n(x - s * 1.7)} ${n(y - s * 0.1)} ${n(x - s * 0.85)} ${n(y - s * 1.25)} ${n(x)} ${n(y - s * 0.45)}C${n(x + s * 0.85)} ${n(y - s * 1.25)} ${n(x + s * 1.7)} ${n(y - s * 0.1)} ${n(x)} ${n(y + s * 0.9)}z`

// tone 是實色，供明暗運算；fill 可為漸層
function big(c: DrawCtx, x: number, y: number, s: number, tone: string, angle: number, fill = tone) {
  const { p, detail } = c
  const rim = `stroke="${lighten(p.accent, 0.65)}" stroke-width="2"`
  let art = ''
  if (detail >= 4) art += path(shape(x, y, s * 1.2), fill, 'opacity=".2"')
  art += path(shape(x, y, s), fill, detail >= 1 ? rim : '')
  if (detail >= 2) art += path(shape(x, y + s * 0.04, s * 0.72), lighten(tone, 0.18), 'opacity=".5"')
  if (detail >= 1) art += line(`M${n(x - s * 0.82)} ${n(y - s * 0.2)}Q${n(x - s * 0.74)} ${n(y - s * 0.66)} ${n(x - s * 0.32)} ${n(y - s * 0.6)}`, '#fff', s * 0.11, 'opacity=".7" stroke-linecap="round"')
  if (detail >= 3) art += circle(x - s * 0.86, y + s * 0.02, s * 0.06, '#fff', 'opacity=".7"')
  return `<g transform="rotate(${n(angle)} ${n(x)} ${n(y)})">${art}</g>`
}

function ribbon(c: DrawCtx, x: number, y: number) {
  const { p, detail } = c
  const band = lighten(p.accent, 0.6)
  let art = [-1, 1].map((s) => polygon([[x + s * 62, y - 4], [x + s * 106, y + 2], [x + s * 92, y + 11], [x + s * 106, y + 22], [x + s * 62, y + 16]], darken(band, 0.3))).join('')
  art += path(`M${n(x - 72)} ${n(y - 10)}Q${n(x)} ${n(y + 6)} ${n(x + 72)} ${n(y - 10)}v20Q${n(x)} ${n(y + 26)} ${n(x - 72)} ${n(y + 10)}z`, band)
  if (detail >= 4) art += line(`M${n(x - 68)} ${n(y - 5)}Q${n(x)} ${n(y + 11)} ${n(x + 68)} ${n(y - 5)}M${n(x - 68)} ${n(y + 6)}Q${n(x)} ${n(y + 22)} ${n(x + 68)} ${n(y + 6)}`, darken(p.accent, 0.2), 1)
  return art
}

const sparkle = (x: number, y: number, r: number, color: string) =>
  path(`M${n(x)} ${n(y - r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x - r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - r)}z`, color)

export const heart: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank, uid } = c
  const wob = () => jitter(fine, jank ? 10 : 1.5)
  const x = 160 + jitter(rnd, 16)
  let art = ''
  if (detail >= 1) art += sky(`${uid}-sky`, mix(p.bg, p.mid, 0.2), mix(p.mid, p.accent, 0.3))
  if (detail >= 2) art += times(detail * 4, () => circle(fine() * 320, fine() * 180, between(fine, 6, 24), lighten(p.accent, between(fine, 0.2, 0.7)), `opacity="${n(between(fine, 0.1, 0.2))}"`))
  if (detail >= 3) art += [96, 74].map((r) => circle(x, 80, r, lighten(p.accent, 0.5), 'opacity=".09"')).join('')
  let fill = p.accent
  if (detail >= 1) {
    art += gradient(`${uid}-heart`, lighten(p.accent, 0.35), darken(p.accent, 0.3), true)
    fill = `url(#${uid}-heart)`
  }
  const floats = detail === 0 ? 2 : 2 + detail * 3
  art += times(floats, (i) => {
    const side = i % 2 ? 1 : -1
    const hx = 160 + side * between(fine, 82, 148)
    const hy = between(fine, 20, 158)
    return path(shape(hx, hy, between(fine, 5, 13)), lighten(p.accent, between(fine, 0.1, 0.6)), detail >= 1 ? `opacity="${n(between(fine, 0.35, 0.9))}"` : '')
  })
  if (variant === 0) {
    art += big(c, x, 78, 54 + jitter(rnd, 5), p.accent, jitter(rnd, 7) + wob(), fill)
  } else if (variant === 1) {
    art += big(c, x - 30, 72, 44, p.accent, -17 + jitter(rnd, 6) + wob(), fill)
    art += big(c, x + 32, 90, 39, mix(p.accent, p.mid, 0.45), 16 + wob())
  } else {
    const spots: [number, number, number][] = [[x - 52, 62, 25], [x + 52, 58, 26], [x, 52, 33], [x - 24, 92, 19], [x + 28, 94, 18]]
    const shown = detail === 0 ? [spots[0], spots[1]] : detail <= 2 ? spots.slice(0, 3) : spots
    if (detail >= 1) art += line(shown.map(([hx, hy, s]) => `M${n(hx)} ${n(hy + s * 0.9)}Q${n((hx + x) / 2 + wob())} ${n(hy + s + 22)} ${n(x)} 160`).join(''), lighten(p.accent, 0.7), 1)
    const tones = [p.accent, mix(p.accent, p.mid, 0.4), p.accent, lighten(p.accent, 0.3), darken(p.accent, 0.15)]
    art += shown.map(([hx, hy, s], i) => big(c, hx, hy, s, tones[i], (hx - x) / 5 + wob(), i === 2 ? fill : tones[i])).join('')
    if (detail === 0) art += line(`M${n(x - 52)} 84L${n(x)} 160L${n(x + 52)} 82`, lighten(p.accent, 0.7), 1.4)
  }
  if (detail >= 3) art += ribbon(c, x, variant === 2 ? 138 : 132)
  if (detail >= 2) {
    const corners: [number, number][] = [[34, 34], [286, 30], [42, 140], [278, 144]]
    art += corners.slice(0, detail).map(([sx, sy]) => sparkle(sx + wob(), sy + wob(), detail >= 4 ? 11 : 8, '#fff')).join('')
  }
  return art
}
