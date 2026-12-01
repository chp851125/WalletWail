import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, sky, stars, times } from '../util.ts'

function globe(c: DrawCtx, id: string, x: number, y: number, r: number, fill: string, banded: boolean) {
  const { p, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 9 : 2)
  let art = circle(x, y, r, fill)
  if (detail < 1) return art
  let inner = ''
  if (banded) {
    const count = detail + 1
    inner += times(count, (i) => {
      const by = y - r * 0.75 + (i * r * 1.5) / count
      const h = (r * 0.6) / count + 2
      return path(`M${n(x - r)} ${n(by)}Q${n(x)} ${n(by + r * 0.22 + wob())} ${n(x + r)} ${n(by)}v${n(h)}Q${n(x)} ${n(by + h + r * 0.22 + wob())} ${n(x - r)} ${n(by + h)}z`,
        i % 2 ? lighten(fill, 0.28) : darken(fill, 0.22))
    })
    if (detail >= 3) inner += `<ellipse cx="${n(x + r * 0.28)}" cy="${n(y + r * 0.3)}" rx="${n(r * 0.24)}" ry="${n(r * 0.13)}" fill="${p.accent}"/>`
  }
  inner += circle(x - r * 0.45, y - r * 0.4, r * 1.35, 'none', `stroke="#000" stroke-width="${n(r * 0.6)}" stroke-opacity=".28"`)
  art += `<defs><clipPath id="${id}"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>`
  if (detail >= 4) art += circle(x, y, r + 4, 'none', `stroke="${lighten(p.accent, 0.4)}" stroke-width="2" stroke-opacity=".4"`)
  return art
}

function craters(c: DrawCtx, x: number, y: number, r: number, count: number, fill: string) {
  return times(count, (i) => {
    // 黃金角分布，避免坑洞重疊成一團
    const a = i * 2.4 + c.fine() * 0.5
    const d = r * 0.78 * Math.sqrt((i + 0.6) / count)
    const cx = x + Math.cos(a) * d
    const cy = y + Math.sin(a) * d
    const s = r * between(c.fine, 0.07, 0.17)
    return circle(cx, cy, s, darken(fill, 0.28)) +
      (c.detail >= 3 ? circle(cx + s * 0.18, cy + s * 0.18, s * 0.68, darken(fill, 0.12)) : '')
  })
}

// 後半弧畫在行星前、前半弧畫在行星後，形成環繞感
function ringed(c: DrawCtx, x: number, y: number, r: number, tilt: number, body: string) {
  const { p, detail } = c
  const arcs = (sweep: number) => {
    const arc = (k: number, color: string, w: number) =>
      line(`M${n(x - r * k)} ${n(y)}A${n(r * k)} ${n(r * k * 0.24)} 0 0 ${sweep} ${n(x + r * k)} ${n(y)}`, color, w)
    let a = arc(1.65, p.accent, r * 0.13)
    if (detail >= 2) a += arc(1.9, lighten(p.accent, 0.5), r * 0.05)
    if (detail >= 4) a += arc(1.42, mix(p.accent, p.mid, 0.5), r * 0.05)
    return `<g transform="rotate(${n(tilt)} ${n(x)} ${n(y)})">${a}</g>`
  }
  return arcs(1) + body + arcs(0)
}

export const planet: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank, uid } = c
  const wob = () => jitter(fine, jank ? 10 : 1.5)
  let art = ''
  if (detail >= 1) art += sky(`${uid}-sky`, darken(p.bg, 0.5), mix(p.bg, p.mid, 0.35))
  if (detail >= 2) art += stars(fine, detail * 11, '#fff', 175)
  if (detail >= 3) {
    const x = between(rnd, 30, 70)
    art += polygon([[x + 46, 20 + wob()], [x, 44], [x + 2, 48]], lighten(p.accent, 0.45), 'opacity=".5"')
    art += circle(x, 46, 3.5, '#fff')
    if (detail >= 4) art += line(`M${n(x + 5)} 47L${n(x + 58)} 30M${n(x - 1)} 40L${n(x + 34)} 14`, '#fff', 0.8, 'opacity=".55"')
  }
  if (variant === 0) {
    const x = 160 + jitter(rnd, 26)
    const r = 52 + jitter(rnd, 6)
    art += ringed(c, x, 84, r, -16 + jitter(rnd, 7) + wob(), globe(c, `${uid}-p0`, x, 84, r, p.mid, true))
    if (detail >= 1) art += circle(x > 160 ? 52 : 268, 118 + wob(), 11, lighten(p.mid, 0.45))
    if (detail >= 3) art += circle(x > 160 ? 49 : 265, 115, 3, darken(p.mid, 0.15))
  } else if (variant === 1) {
    const x = 128 + jitter(rnd, 22)
    const r = 62 + jitter(rnd, 7)
    const rock = mix(p.mid, p.accent, 0.35)
    art += globe(c, `${uid}-p0`, x, 90, r, rock, false)
    art += craters(c, x, 90, r, detail === 0 ? 2 : 2 + detail * 3, rock)
    if (detail >= 1) {
      const mx = 258 + jitter(rnd, 14)
      art += circle(mx, 48, 20, lighten(p.mid, 0.35))
      if (detail >= 2) art += craters(c, mx, 48, 20, detail, lighten(p.mid, 0.35))
    }
    if (detail >= 4) art += times(14, () => circle(between(fine, 200, 310), between(fine, 100, 150), between(fine, 1, 3.2), darken(rock, 0.2)))
  } else {
    const x = 108 + jitter(rnd, 18)
    const sx = 226 + jitter(rnd, 16)
    art += globe(c, `${uid}-p0`, x, 92, 54, p.mid, true)
    const small = globe(c, `${uid}-p1`, sx, 54, 28, p.accent, false) +
      (detail >= 2 ? craters(c, sx, 54, 28, detail + 1, p.accent) : '')
    art += detail >= 3 ? ringed(c, sx, 54, 28, 22 + wob(), small) : small
    if (detail >= 1) art += line(`M${n(x + 44)} 52Q${n((x + sx) / 2 + 20)} 18 ${n(sx - 24)} 34`, lighten(p.accent, 0.5), 1.2, 'stroke-dasharray="3 5" opacity=".7"')
  }
  if (detail >= 4) art += times(5, () => {
    const x = between(fine, 20, 300)
    const y = between(fine, 18, 150)
    return line(`M${n(x - 5)} ${n(y)}h10M${n(x)} ${n(y - 5)}v10`, lighten(p.accent, 0.6), 1)
  })
  return art
}
