import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, rect, sky, stars, times } from '../util.ts'

// 原點在護手中央，劍尖朝 +y
function blade(c: DrawCtx, x: number, y: number, angle: number, len: number) {
  const { p, detail } = c
  const steel = lighten(p.mid, 0.68)
  const gold = p.accent
  let art = polygon([[-9, 0], [9, 0], [8, len - 18], [0, len], [-8, len - 18]], steel)
  if (detail >= 3) art += polygon([[0, 0], [9, 0], [8, len - 18], [0, len]], darken(steel, 0.18))
  if (detail >= 2) art += line(`M0 6V${n(len - 24)}`, darken(steel, 0.38), 1.6)
  if (detail >= 1) {
    art += rect(-4, -27, 8, 27, mix(gold, p.bg, 0.45))
    art += circle(0, -30, 6.5, gold)
  }
  art += path('M-27 -2Q-14 -8 0 -6Q14 -8 27 -2L25 5Q12 1 0 3Q-12 1-25 5z', gold)
  if (detail >= 3) art += line('M-4 -22l8 4M-4 -15l8 4M-4 -8l8 4', darken(gold, 0.15), 1.5)
  if (detail >= 4) art += circle(0, -1.5, 3.5, lighten(gold, 0.7)) + line(`M-5 8V${n(len - 28)}`, '#fff', 1, 'opacity=".7"')
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)})">${art}</g>`
}

function rock(c: DrawCtx, x: number, y: number, w: number, h: number, tone: number) {
  const { fine, jank, p } = c
  const wob = () => jitter(fine, jank ? 9 : 2.5)
  const base = mix(p.mid, p.bg, tone)
  const top: [number, number][] = [[x - w * 0.28 + wob(), y - h + wob()], [x + w * 0.2 + wob(), y - h * 0.9 + wob()]]
  let art = polygon([[x - w / 2, y], [x - w * 0.42 + wob(), y - h * 0.6], ...top, [x + w * 0.46 + wob(), y - h * 0.5], [x + w / 2, y]], base)
  if (c.detail >= 3) art += polygon([...top, [x + wob(), y - h * 0.55]], lighten(base, 0.18))
  return art
}

function flag(c: DrawCtx, x: number) {
  const { p, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 10 : 2)
  let art = rect(x - 2, 24, 4, 136, darken(p.bg, 0.4))
  art += path(`M${n(x + 2)} 30Q${n(x + 26)} ${n(20 + wob())} ${n(x + 52)} 32L${n(x + 40)} 46L${n(x + 54)} ${n(64 + wob())}Q${n(x + 26)} 52 ${n(x + 2)} 64z`, darken(p.accent, 0.25))
  if (detail >= 2) art += circle(x + 22, 45, 7, lighten(p.accent, 0.55)) + circle(x, 22, 4, p.accent)
  if (detail >= 4) art += line(`M${n(x + 4)} 36Q${n(x + 26)} 27 ${n(x + 46)} 37M${n(x + 4)} 58Q${n(x + 26)} 47 ${n(x + 48)} 58`, lighten(p.accent, 0.5), 1.2)
  return art
}

export const sword: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 9 : 1.2)
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, darken(p.bg, 0.25), mix(p.mid, p.accent, 0.2))
  if (detail >= 2) art += [92, 66, 42].map((r) => circle(160, 76, r, p.accent, 'opacity=".08"')).join('')
  if (detail >= 3) art += stars(fine, 12, lighten(p.accent, 0.5), 90)
  if (variant === 0) {
    const angle = 14 + jitter(rnd, 8)
    const x = 183 + jitter(rnd, 12)
    art += blade(c, x, 46, angle + wob(), 100)
    const sx = x - Math.sin((angle * Math.PI) / 180) * 88
    if (detail >= 2) art += rock(c, sx - 66, 168, 74, 42, 0.5) + rock(c, sx + 70, 170, 86, 36, 0.55)
    art += rock(c, sx, 168, 120, 58, 0.25)
    if (detail >= 3) art += line(`M${n(sx - 8)} 114l-10 14 6 10M${n(sx + 6)} 116l14 12`, darken(p.bg, 0.4), 1.4)
  } else if (variant === 1) {
    for (const a of [44, -44]) art += blade(c, 160 + Math.sin((a * Math.PI) / 180) * 66, 82 - 0.72 * 66, a + wob(), 128)
    art += path(`M124 ${n(54 + wob())}Q160 42 196 ${n(54 + wob())}Q198 106 160 128Q122 106 124 54z`, p.mid, `stroke="${p.accent}" stroke-width="4"`)
    if (detail >= 1) art += polygon([[160, 62], [176 + jitter(rnd, 5), 82], [160, 106], [144 + jitter(rnd, 5), 82]], p.accent)
    if (detail >= 2) art += path('M160 47Q142 50 128 56Q127 104 160 124z', '#000', 'opacity=".18"')
    if (detail >= 3) art += [[133, 62], [187, 62], [140, 100], [180, 100]].map(([x, y]) => circle(x, y, 2.6, lighten(p.accent, 0.6))).join('')
    if (detail >= 4) art += circle(160, 83, 6, lighten(p.accent, 0.75))
  } else {
    const x = 128 + jitter(rnd, 16)
    if (detail >= 1) art += flag(c, x + 74)
    art += blade(c, x, 48, wob(), 112)
    if (detail >= 2) art += rock(c, x - 58, 170, 70, 30, 0.5)
    art += rock(c, x + 2, 172, 92, 30, 0.3)
  }
  art += rect(0, 166, 320, 14, darken(p.bg, 0.6))
  if (detail >= 2) art += times(detail >= 4 ? 6 : 3, (i) => rock(c, 20 + i * (detail >= 4 ? 56 : 120) + wob(), 174, between(fine, 22, 40), between(fine, 8, 16), 0.65))
  if (detail >= 1) {
    art += times(detail * 5, () => {
      const x = between(fine, 40, 280)
      const y = between(fine, 36, 150)
      const r = between(fine, 1.5, 3.8)
      return polygon([[x, y - r], [x + r * 0.5, y], [x, y + r], [x - r * 0.5, y]], lighten(p.accent, between(fine, 0, 0.6)))
    })
  }
  return art
}
