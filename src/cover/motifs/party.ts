import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, rect, sky, times } from '../util.ts'

function balloon(c: DrawCtx, x: number, y: number, r: number, fill: string, tie: [number, number]) {
  const { fine, detail, jank } = c
  const ry = r * 1.22
  let art = ''
  if (detail >= 1) art += line(`M${n(x)} ${n(y + ry)}Q${n(x + jitter(fine, jank ? 30 : 12))} ${n((y + ry + tie[1]) / 2)} ${n(tie[0])} ${n(tie[1])}`, lighten(fill, 0.55), 1)
  art += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(ry)}" fill="${fill}"/>`
  if (detail >= 2) art += polygon([[x, y + ry - 1], [x - 4, y + ry + 5], [x + 4, y + ry + 5]], darken(fill, 0.2))
  if (detail >= 3) art += `<ellipse cx="${n(x - r * 0.38)}" cy="${n(y - ry * 0.4)}" rx="${n(r * 0.18)}" ry="${n(ry * 0.26)}" fill="#fff" opacity=".6"/>`
  return art
}

function hat(c: DrawCtx, x: number, base: number, h: number, angle: number) {
  const { p, detail } = c
  const w = h * 0.42
  const top = base - h
  const at = (t: number) => `M${n(x - w * t)} ${n(top + h * t)}Q${n(x)} ${n(top + h * t + 12 * t)} ${n(x + w * t)} ${n(top + h * t)}`
  let art = polygon([[x - w, base], [x, top], [x + w, base]], p.accent)
  if (detail >= 2) art += line(at(0.35) + at(0.65), lighten(p.mid, 0.5), h * 0.08)
  if (detail >= 3) art += polygon([[x, top], [x + w, base], [x + w * 0.35, base]], '#000', 'opacity=".16"')
  if (detail >= 1) art += line(at(1), lighten(p.accent, 0.65), h * 0.09, 'stroke-linecap="round"')
  art += circle(x, top, h * 0.11, lighten(p.mid, 0.7))
  if (detail >= 4) art += times(8, (i) => circle(x + Math.cos(i * 0.785) * h * 0.13, top + Math.sin(i * 0.785) * h * 0.13, h * 0.035, '#fff'))
  return `<g transform="rotate(${n(angle)} ${n(x)} ${n(base)})">${art}</g>`
}

function disco(c: DrawCtx, x: number, y: number, r: number) {
  const { p, rnd, detail } = c
  let art = rect(x - 1, 0, 2, y - r, lighten(p.mid, 0.4))
  art += circle(x, y, r, mix(p.mid, '#c9d4e0', 0.6))
  const rows = detail >= 3 ? [-0.66, -0.33, 0, 0.33, 0.66] : [-0.5, 0, 0.5]
  const grid = rows.map((k) => {
    const half = r * Math.sqrt(1 - k * k)
    return `M${n(x - half)} ${n(y + r * k)}H${n(x + half)}`
  }).join('')
  const meridians = rows.map((k) => `M${n(x)} ${n(y - r)}Q${n(x + r * k * 2)} ${n(y)} ${n(x)} ${n(y + r)}`).join('')
  art += line(grid + (detail >= 1 ? meridians : ''), darken(p.mid, 0.2), 1.2)
  if (detail >= 2) {
    art += times(detail * 3, () => {
      const a = rnd() * 6.28
      const d = Math.sqrt(rnd()) * r * 0.82
      return rect(x + Math.cos(a) * d - 3, y + Math.sin(a) * d - 3, 6, 6, rnd() < 0.5 ? '#fff' : lighten(p.accent, 0.3), 'opacity=".85"')
    })
  }
  if (detail >= 4) art += line(`M${n(x - r * 0.45)} ${n(y - r * 0.75)}v20M${n(x - r * 0.45 - 10)} ${n(y - r * 0.75 + 10)}h20`, '#fff', 2)
  return art
}

export const party: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 10 : 2)
  const colors = [p.accent, p.mid, lighten(p.accent, 0.55), lighten(p.mid, 0.4), darken(p.accent, 0.2)]
  const x = 160 + jitter(rnd, 18)
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, mix(p.bg, p.mid, 0.25), darken(p.bg, 0.3))
  if (detail >= 1) {
    const rays = 4 + detail * 2
    art += path(times(rays, (i) => {
      const a = (i / rays) * 6.283 + 0.2
      return `M${n(x)} 80L${n(x + Math.cos(a) * 260)} ${n(80 + Math.sin(a) * 260)}L${n(x + Math.cos(a + 2.6 / rays) * 260)} ${n(80 + Math.sin(a + 2.6 / rays) * 260)}z`
    }), lighten(p.mid, 0.35), 'opacity=".16"')
  }
  if (detail >= 2) {
    art += times(detail - 1, (i) => {
      const sx = i % 2 ? 300 - i * 14 : 20 + i * 18
      return line(`M${n(sx)} -4q${n(26 + wob())} 22 0 44t0 44${detail >= 4 ? 't0 34' : ''}`, colors[(i + 2) % 5], 3.5, 'stroke-linecap="round" opacity=".85"')
    })
  }
  if (variant === 0) {
    const tie: [number, number] = [x, 158]
    if (detail >= 1) art += balloon(c, x - 46 + wob(), 70, 24, colors[3], tie) + balloon(c, x + 46 + wob(), 66, 25, colors[4], tie)
    if (detail >= 3) art += balloon(c, x - 20, 38, 20, colors[2], tie) + balloon(c, x + 24, 40, 19, colors[1], tie)
    art += balloon(c, x + wob(), 68, 31, p.accent, tie)
    if (detail === 0) art += balloon(c, x - 52, 82, 22, colors[3], tie)
    if (detail >= 2) art += path(`M${n(x)} 152l-16 -8v16zM${n(x)} 152l16 -8v16z`, colors[2])
  } else if (variant === 1) {
    art += hat(c, x, 144, 108, -8 + jitter(rnd, 7))
    if (detail >= 1) art += balloon(c, 56 + wob(), 62, 22, colors[3], [74, 160])
    if (detail >= 2) art += hat(c, x + 94, 152, 52, 22 + wob())
    if (detail >= 3) art += balloon(c, 270 + wob(), 46, 18, colors[2], [262, 116])
  } else {
    art += disco(c, x, 76, 44)
    if (detail >= 2) art += balloon(c, 48 + wob(), 80, 20, colors[3], [62, 164]) + balloon(c, 272 + wob(), 88, 20, colors[4], [258, 164])
    if (detail >= 3) art += [-1, 1].map((s) => polygon([[x, 76], [x + s * 190, 136], [x + s * 190, 168]], lighten(p.accent, 0.3), 'opacity=".15"')).join('')
  }
  art += times(detail === 0 ? 0 : detail * 10, (i) => {
    const cx = between(fine, 8, 312)
    const cy = between(fine, 8, 172)
    const color = colors[i % 5]
    if (i % 4 === 3) return circle(cx, cy, between(fine, 1.2, 2.8), color)
    return rect(cx, cy, between(fine, 5, 9), 3, color, `transform="rotate(${Math.round(fine() * 180)} ${n(cx)} ${n(cy)})"`)
  })
  return art
}
