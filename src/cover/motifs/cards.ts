import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, rect, sky, times } from '../util.ts'

function suit(kind: number, x: number, y: number, s: number, fill: string): string {
  if (kind === 1) return polygon([[x, y - s], [x + s * 0.75, y], [x, y + s], [x - s * 0.75, y]], fill)
  const stem = `M${n(x)} ${n(y)}L${n(x + s * 0.45)} ${n(y + s)}H${n(x - s * 0.45)}z`
  if (kind === 2) {
    return circle(x, y - s * 0.5, s * 0.46, fill) + circle(x - s * 0.5, y + s * 0.2, s * 0.46, fill) +
      circle(x + s * 0.5, y + s * 0.2, s * 0.46, fill) + path(stem, fill)
  }
  // 黑桃 = 倒置的愛心加底座
  const f = kind === 3 ? -1 : 1
  const heart = `M${n(x)} ${n(y + s * f)}C${n(x - s * 1.5)} ${n(y)} ${n(x - s * 0.8)} ${n(y - s * 1.2 * f)} ${n(x)} ${n(y - s * 0.4 * f)}C${n(x + s * 0.8)} ${n(y - s * 1.2 * f)} ${n(x + s * 1.5)} ${n(y)} ${n(x)} ${n(y + s * f)}z`
  return path(kind === 3 ? heart + stem : heart, fill)
}

function face(c: DrawCtx, x: number, y: number, w: number, kind: number) {
  const { p, detail } = c
  const h = w * 1.45
  const ink = kind < 2 ? darken(p.accent, 0.35) : darken(p.bg, 0.45)
  let art = rect(x, y, w, h, lighten(p.accent, 0.84), `rx="${n(w * 0.1)}" stroke="${p.accent}" stroke-width="1.8"`)
  if (detail >= 1) art += suit(kind, x + w / 2, y + h / 2, w * 0.24, ink)
  if (detail >= 2) art += suit(kind, x + w * 0.17, y + w * 0.2, w * 0.09, ink)
  if (detail >= 3) art += suit(kind, x + w * 0.83, y + h - w * 0.2, w * 0.09, ink)
  if (detail >= 4) art += rect(x + 3, y + 3, w - 6, h - 6, 'none', `rx="3" stroke="${p.accent}" stroke-width=".7" stroke-opacity=".6"`)
  return art
}

function back(c: DrawCtx, x: number, y: number, w: number, angle: number) {
  const { p, detail } = c
  const h = w * 1.45
  let art = rect(x, y, w, h, p.bg, `rx="5" stroke="${lighten(p.accent, 0.6)}" stroke-width="2.5"`)
  const cell = (w - 10) / 3
  const rows = Math.floor((h - 10) / cell)
  art += path(times(3 * rows, (i) => {
    const cx = x + 5 + cell * (i % 3 + 0.5)
    const cy = y + 5 + cell * (Math.floor(i / 3) + 0.5)
    return `M${n(cx)} ${n(cy - cell / 2)}l${n(cell / 2)} ${n(cell / 2)} ${n(-cell / 2)} ${n(cell / 2)} ${n(-cell / 2)} ${n(-cell / 2)}z`
  }), p.mid)
  if (detail >= 3) art += rect(x + 4, y + 4, w - 8, h - 8, 'none', `stroke="${p.accent}" stroke-width="1"`)
  return `<g transform="rotate(${n(angle)} ${n(x + w / 2)} ${n(y + h / 2)})">${art}</g>`
}

function chip(c: DrawCtx, x: number, y: number, r: number, fill: string) {
  return circle(x, y, r, fill) +
    circle(x, y, r * 0.78, 'none', `stroke="#fff" stroke-width="${n(r * 0.28)}" stroke-dasharray="${n(r * 0.5)} ${n(r * 0.5)}"`) +
    (c.detail >= 3 ? circle(x, y, r * 0.42, darken(fill, 0.25)) : '')
}

export const cards: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 9 : 1.2)
  const turn = (a: number, x: number, y: number, body: string) =>
    `<g transform="rotate(${n(a + wob())} ${n(x)} ${n(y)})">${body}</g>`
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-felt`, mix(p.mid, p.bg, 0.35), darken(p.bg, 0.35))
  if (detail >= 2) art += [140, 105, 70].map((r) => circle(160, 85, r, lighten(p.mid, 0.2), 'opacity=".08"')).join('')
  if (detail >= 3) art += line(times(17, (i) => `M${i * 24 - 80} 0l90 180M${i * 24 + 10} 0l-90 180`), lighten(p.mid, 0.3), 0.5, 'opacity=".18"')
  const first = Math.floor(rnd() * 4)
  const tilt = jitter(rnd, 5)
  if (variant === 0) {
    const angles = detail === 0 ? [-18, 14] : detail === 1 ? [-24, 0, 24] : [-30, -15, 0, 15, 30]
    if (detail >= 2) art += back(c, 36 + jitter(rnd, 10), 42, 44, -34 + wob())
    art += angles.map((a, i) => turn(a + tilt, 160, 190, face(c, 132, 38, 56, (first + i) % 4))).join('')
    if (detail === 0) art += suit(first, 160, 142, 14, p.accent)
  } else if (variant === 1) {
    const count = detail === 0 ? 2 : detail + 2
    for (let i = count - 1; i >= 1; i--) art += back(c, 104 + i * 5, 36 - i * 2.5, 66, tilt + wob())
    art += turn(tilt - 6, 137, 84, face(c, 104, 36, 66, first))
    if (detail >= 1) art += turn(18, 232, 90, face(c, 210, 58, 44, (first + 1) % 4))
  } else {
    if (detail >= 1) art += back(c, 46, 66 + jitter(rnd, 8), 46, -26 + wob())
    if (detail >= 2) art += turn(32, 266, 52, face(c, 248, 26, 36, (first + 2) % 4))
    if (detail >= 2) art += line(`M30 150Q80 128 118 110M52 164Q96 146 128 128${detail >= 4 ? 'M24 126Q66 112 108 90' : ''}`, p.accent, 2.5, 'opacity=".55" stroke-linecap="round"')
    art += turn(17 + tilt, 168, 80, face(c, 128, 22, 80, first))
    art += suit((first + 1) % 4, 256 + wob(), 112, 13, p.accent)
  }
  if (detail >= 2) {
    const spots: [number, number][] = [[48, 146], [270, 138], [292, 154], [72, 158], [244, 160]]
    art += spots.slice(0, detail === 4 ? 5 : detail).map(([x, y], i) => chip(c, x + wob(), y + wob(), 13 - (i % 2) * 2, i % 2 ? p.mid : darken(p.accent, 0.15))).join('')
  }
  if (detail >= 4) art += times(10, (i) => suit(i % 4, fine() * 320, between(fine, 14, 60), between(fine, 2.5, 4.5), lighten(p.accent, 0.4)))
  return art
}
