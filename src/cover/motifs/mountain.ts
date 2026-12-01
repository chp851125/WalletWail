import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, rect, ridge, sky, stars, times } from '../util.ts'

function peak(c: DrawCtx, x: number, y: number, half: number, fill: string) {
  const { p, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 10 : 2)
  const h = 180 - y
  let art = polygon([[x - half, 180], [x, y], [x + half, 180]], fill)
  if (detail >= 2) art += polygon([[x, y], [x + half, 180], [x + half * 0.2, 180], [x + wob(), y + h * 0.45]], darken(fill, 0.22))
  // 雪帽下緣沿山坡之間鋸齒展開
  const t = 0.3
  const teeth: [number, number][] = [0.55, 0.28, 0, -0.28, -0.55].map((k, i) =>
    [x + half * t * k + wob(), y + h * (t + (i % 2 ? -0.08 : 0.04)) + wob()])
  art += polygon([[x, y], [x + half * t, y + h * t], ...teeth, [x - half * t, y + h * t]], lighten(p.mid, 0.85))
  return art
}

function pine(c: DrawCtx, x: number, y: number, s: number) {
  const fill = darken(c.p.bg, 0.45)
  return polygon([[x, y - s * 2.4], [x + s * 0.6, y - s * 1.4], [x + s * 0.3, y - s * 1.4], [x + s, y - s * 0.3], [x - s, y - s * 0.3], [x - s * 0.3, y - s * 1.4], [x - s * 0.6, y - s * 1.4]], fill) +
    rect(x - s * 0.12, y - s * 0.3, s * 0.24, s * 0.5, fill)
}

const cloud = (x: number, y: number, w: number, color: string) =>
  rect(x, y, w, 7, color, 'rx="3.5" opacity=".6"') + rect(x + w * 0.2, y - 5, w * 0.5, 8, color, 'rx="4" opacity=".6"')

export const mountain: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 10 : 1.5)
  const tones = [
    [p.mid, lighten(p.accent, 0.35)],
    [darken(p.bg, 0.5), mix(p.bg, p.mid, 0.4)],
    [mix(p.mid, '#9aa6b2', 0.55), lighten(p.mid, 0.6)],
  ][variant]
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, tones[0], tones[1])
  const x = 150 + jitter(rnd, 35)
  const top = 44 + jitter(rnd, 10)
  if (variant === 0) {
    const sx = x + (x > 160 ? -72 : 72)
    if (detail >= 3) art += times(9, (i) => polygon([[sx, 78], [sx - 150 + i * 36, 0], [sx - 136 + i * 36, 0]], lighten(p.accent, 0.5), 'opacity=".14"'))
    if (detail >= 2) art += circle(sx, 76, 36, lighten(p.accent, 0.35), 'opacity=".3"')
    art += circle(sx, 76, 24, lighten(p.accent, 0.5))
  } else if (variant === 1) {
    const mx = x > 160 ? 62 : 258
    if (detail >= 2) art += stars(fine, detail * 12, '#fff', 100)
    if (detail >= 4) art += circle(mx, 40, 30, lighten(p.accent, 0.5), 'opacity=".14"')
    art += circle(mx, 40, 19, lighten(p.accent, 0.72))
    if (detail >= 1) art += circle(mx + 8, 35, 16, tones[0], 'opacity=".92"')
  } else if (detail >= 1) {
    art += circle(x > 160 ? 62 : 258, 42, 17, '#fff', 'opacity=".4"')
  }
  if (detail >= 2) art += ridge(rnd, 118, 42, 7, mix(p.mid, tones[1], 0.45))
  if (detail >= 3) art += ridge(rnd, 134, 34, 9, mix(p.mid, tones[1], 0.15))
  if (detail >= 1) art += peak(c, x + (x > 160 ? -92 : 92), top + 40 + wob(), 84, mix(p.mid, p.bg, 0.2))
  art += peak(c, x, top, 118, mix(p.mid, p.bg, 0.45))
  if (detail >= 3) {
    art += rect(x - 1, top - 22, 2, 23, lighten(p.accent, 0.6))
    art += path(`M${n(x + 1)} ${n(top - 22)}l${n(20 + wob())} 6-20 7z`, p.accent)
  }
  if (detail >= 2) art += cloud(between(rnd, 20, 90), 82 + wob(), 74, '#fff') + cloud(between(rnd, 190, 240), 104 + wob(), 62, '#fff')
  if (detail >= 4) art += cloud(between(rnd, 110, 160), 126, 90, '#fff')
  art += detail >= 1 ? path(`M-10 190V158Q80 ${n(142 + jitter(rnd, 10))} 165 162T330 152V190z`, darken(p.bg, 0.3)) : ''
  if (detail >= 2) {
    art += times(detail * 3, (i) => {
      const left = i % 2 === 0
      const px = (left ? 8 : 312) + (left ? 1 : -1) * (Math.floor(i / 2) * 19) + wob()
      return pine(c, px, 166 + jitter(fine, 8), between(fine, 8, 14) - Math.floor(i / 4))
    })
  }
  if (variant === 2) {
    const flakes = detail === 0 ? 0 : detail * 14
    art += line(times(flakes, () => {
      const fx = fine() * 340
      const fy = fine() * 172
      return `M${n(fx)} ${n(fy)}l${n(-between(fine, 3, 9))} ${n(between(fine, 2, 6))}`
    }), '#fff', 1.4, 'opacity=".8" stroke-linecap="round"')
    if (detail >= 4) art += times(10, () => circle(fine() * 320, fine() * 170, between(fine, 1.2, 2.8), '#fff', 'opacity=".7"'))
  } else if (detail >= 4) {
    art += times(3, (i) => line(`M${n(70 + i * 40 + jitter(fine, 14))} ${n(32 + jitter(fine, 12))}q5 -5 9 0q4 -5 9 0`, darken(p.bg, 0.4), 1.4))
  }
  return art
}
