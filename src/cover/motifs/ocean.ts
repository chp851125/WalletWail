import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, rect, sky, stars, times } from '../util.ts'

function wave(c: DrawCtx, y: number, amp: number, fill: string) {
  const step = between(c.rnd, 34, 52)
  let d = `M-20 190V${n(y)}`
  for (let x = -20; x < 330; x += step) {
    d += `Q${n(x + step / 2)} ${n(y - amp + jitter(c.fine, c.jank ? 10 : 2))} ${n(x + step)} ${n(y)}`
    amp = -amp
  }
  return path(`${d}V190z`, fill)
}

function surface(c: DrawCtx) {
  const { p, rnd, fine, detail, variant } = c
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, p.bg, mix(p.mid, p.accent, 0.4))
  const sunX = variant === 0 ? 235 + jitter(rnd, 25) : 70 + jitter(rnd, 25)
  art += circle(sunX, 72, 26, lighten(p.accent, 0.25))
  if (detail >= 3) art += times(5, () => rect(between(fine, 0, 260), between(fine, 18, 70), between(fine, 30, 70), 3, '#fff', 'opacity=".2"'))
  art += wave(c, 96, 4, mix(p.mid, p.bg, 0.15))
  if (detail >= 2) art += times(detail * 3, () => rect(sunX + jitter(fine, 36), between(fine, 100, 130), between(fine, 8, 22), 1.5, p.accent, 'opacity=".7"'))
  if (variant === 0) {
    const x = 120 + jitter(rnd, 35)
    art += polygon([[x, 52], [x, 104], [x - 32 + jitter(fine, 5), 104]], lighten(p.accent, 0.6))
    if (detail >= 1) art += polygon([[x + 4, 62], [x + 4, 104], [x + 30, 104]], lighten(p.mid, 0.5))
    art += path(`M${n(x - 40)} 108H${n(x + 40)}L${n(x + 28)} 122H${n(x - 28)}z`, darken(p.bg, 0.45))
    if (detail >= 3) art += line(`M${n(x + 2)} 48V108`, darken(p.bg, 0.5), 2) + path(`M${n(x + 2)} 46l14 4-14 5z`, p.accent)
  } else {
    const x = 225 + jitter(rnd, 25)
    if (detail >= 2) art += polygon([[x, 50], [x - 150, 24], [x - 150, 72]], p.accent, 'opacity=".25"')
    art += polygon([[x - 13, 124], [x - 8, 58], [x + 8, 58], [x + 13, 124]], lighten(p.mid, 0.65))
    if (detail >= 1) art += rect(x - 9, 44, 18, 14, p.accent) + polygon([[x - 12, 44], [x, 32], [x + 12, 44]], darken(p.bg, 0.4))
    if (detail >= 3) art += rect(x - 10, 74, 20, 9, darken(p.accent, 0.3)) + rect(x - 11.5, 96, 23, 9, darken(p.accent, 0.3))
    art += path(`M${n(x - 34)} 132Q${n(x - 8)} 110 ${n(x + 38)} 132z`, darken(p.bg, 0.5))
  }
  if (detail >= 1) art += wave(c, 122, 6, mix(p.mid, p.bg, 0.45))
  art += wave(c, 142, 8, darken(p.mid, 0.4))
  if (detail >= 3) art += wave(c, 162, 7, darken(p.bg, 0.25))
  if (detail >= 4) {
    art += times(14, () => line(`M${n(fine() * 300)} ${n(between(fine, 130, 172))}q6 -4 12 0`, '#fff', 1, 'opacity=".45"'))
    art += times(3, (i) => line(`M${n(60 + i * 38 + jitter(fine, 14))} ${n(30 + jitter(fine, 12))}q5 -5 9 0q4 -5 9 0`, darken(p.bg, 0.3), 1.4))
  }
  return art
}

function deep(c: DrawCtx) {
  const { p, rnd, fine, detail } = c
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sea`, mix(p.mid, p.bg, 0.2), darken(p.bg, 0.55))
  if (detail >= 2) art += times(3, (i) => polygon([[60 + i * 80, 0], [85 + i * 80, 0], [50 + i * 85, 180], [10 + i * 85, 180]], lighten(p.mid, 0.4), 'opacity=".09"'))
  const jelly = (x: number, y: number, r: number) => {
    let j = path(`M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 0 1 ${n(r * 2)} 0q${n(-r)} ${n(r * 0.4)} ${n(-r * 2)} 0z`, p.accent, 'opacity=".85"')
    if (detail >= 1) {
      j += line(times(detail >= 3 ? 5 : 3, (i) => `M${n(x - r * 0.7 + i * r * (detail >= 3 ? 0.35 : 0.7))} ${n(y + 4)}q${n(jitter(fine, 10))} ${n(r * 0.7)} 0 ${n(r * 1.4)}`), p.accent, 1.5, 'opacity=".7"')
    }
    if (detail >= 4) j += circle(x, y - r * 0.4, r * 1.3, p.accent, 'opacity=".13"')
    return j
  }
  art += jelly(95 + jitter(rnd, 30), 62 + jitter(rnd, 12), 30)
  if (detail >= 2) art += jelly(250 + jitter(rnd, 25), 42 + jitter(rnd, 10), 16)
  const fish = (x: number, y: number, s: number) =>
    path(`M${n(x)} ${n(y)}q${n(s)} ${n(-s * 0.8)} ${n(s * 2)} 0q${n(-s)} ${n(s * 0.8)} ${n(-s * 2)} 0l${n(-s * 0.7)} ${n(-s * 0.5)}v${n(s)}z`, darken(p.bg, 0.6))
  const fx = 190 + jitter(rnd, 25)
  art += times(detail >= 1 ? 3 + detail * 2 : 2, (i) => fish(fx + (i % 4) * 26 + jitter(fine, 9), 92 + Math.floor(i / 4) * 17 + jitter(fine, 6), 7))
  if (detail >= 2) art += times(detail * 5, () => circle(fine() * 320, fine() * 160, between(fine, 1, 3.5), 'none', 'stroke="#fff" stroke-opacity=".45"'))
  art += path(`M-10 190V160Q70 ${n(140 + jitter(fine, 8))} 150 164T330 154V190z`, darken(p.bg, 0.7))
  if (detail >= 3) art += times(9, () => line(`M${n(fine() * 320)} 175q-9 -14 0 -24t0 -22`, mix(p.mid, p.accent, 0.3), 2.5, 'opacity=".6"'))
  if (detail >= 4) art += stars(fine, 20, lighten(p.accent, 0.5), 170)
  return art
}

export const ocean: MotifFn = (c) => (c.variant === 2 ? deep(c) : surface(c))
