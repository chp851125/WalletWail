import type { MotifFn } from '../types.ts'
import { between, circle, jitter, lighten, polygon, rect, times } from '../util.ts'

export const fallbackMotif: MotifFn = (c) => {
  const { p, fine, rnd, variant } = c
  const x = 90 + variant * 70 + jitter(rnd, 20)
  let art = circle(x, between(rnd, 50, 80), between(rnd, 30, 45) + jitter(fine, 4), p.mid)
  art += polygon(
    [[40 + jitter(fine, 20), 150], [150 + jitter(rnd, 40), 40], [260 + jitter(fine, 20), 150]],
    p.accent, 'opacity=".85"',
  )
  art += times(c.detail * 2, () =>
    rect(between(fine, 10, 290), between(fine, 20, 150), between(fine, 8, 26), between(fine, 8, 26),
      lighten(p.mid, 0.25), 'opacity=".45"'))
  return `${art}<text x="12" y="22" font-size="11" font-family="sans-serif" fill="#fff" opacity=".8">待 7b</text>`
}
