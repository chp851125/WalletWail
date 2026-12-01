import type { MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, mix, path, polygon, rect, ridge, sky, stars, times } from '../util.ts'

export const castle: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 7 : 1.5)
  const night = variant !== 1
  const stone = lighten(p.mid, 0.22)
  const roof = darken(p.accent, 0.3)
  const cx = [160, 175, 145][variant] + jitter(rnd, 12)
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, p.bg, mix(p.mid, p.accent, night ? 0.1 : 0.45))
  if (detail >= 3 && night) art += stars(fine, detail * 7, '#fff', 80)
  const sunX = variant === 2 ? 60 : 255
  art += circle(sunX + wob(), 38 + wob(), night ? 18 : 26, lighten(p.accent, night ? 0.6 : 0.2))
  if (detail >= 2 && variant === 0) art += circle(sunX - 8, 33, 15, mix(p.bg, p.mid, 0.2))
  if (detail >= 2) art += ridge(rnd, 125, 40, 8, mix(p.mid, p.bg, 0.5))

  const tower = (x: number, top: number, w: number) => {
    let t = rect(x - w / 2, top, w, 150 - top, stone)
    t += polygon([[x - w / 2 - 4, top], [x + wob(), top - w * 1.3], [x + w / 2 + 4, top]], roof)
    if (detail >= 2) t += rect(x - 2.5, top + 10, 5, 9, p.accent)
    if (detail >= 4) {
      t += rect(x - 2.5, top + 30, 5, 9, p.accent)
      t += path(`M${x} ${top - w * 1.3}v-12l12 4-12 4`, p.accent)
    }
    return t
  }
  const tall = between(rnd, 62, 74)
  art += tower(cx - 52, tall + wob(), 22)
  art += tower(cx + 52, tall + 12 + wob(), 22)
  if (variant !== 1 && detail >= 1) art += tower(cx + (variant === 0 ? 82 : -82), tall + 30, 18)
  art += rect(cx - 36, 86 + wob(), 72, 66, stone)
  if (detail >= 1) art += times(6, (i) => rect(cx - 36 + i * 13.4, 79 + wob(), 7, 9, stone))
  art += path(`M${cx - 12} 150v-18a12 14 0 0 1 24 0v18z`, darken(p.bg, 0.5))
  if (detail >= 3) {
    art += times(6, (i) =>
      rect(cx - 27 + (i % 3) * 23, 94 + Math.floor(i / 3) * 18, 6, 8, p.accent,
        `opacity="${fine() > 0.3 ? 1 : 0.35}"`))
  }
  if (detail >= 4) {
    art += times(14, () =>
      rect(cx - 34 + fine() * 60, 90 + fine() * 52, 7, 3, lighten(stone, 0.18), 'opacity=".6"'))
    art += path(`M${cx - 7} 150v-20M${cx} 150v-26M${cx + 7} 150v-20`, 'none', `stroke="${roof}"`)
  }
  art += path(`M-10 190V158Q80 ${134 + wob()} 160 150T330 146V190z`, darken(p.bg, 0.3))
  if (detail >= 3) {
    art += times(10, () => {
      const x = fine() * 320
      return polygon([[x - 6, 172], [x, between(fine, 150, 162)], [x + 6, 172]], darken(p.bg, 0.55))
    })
  }
  return art
}
