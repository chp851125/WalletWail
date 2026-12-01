import type { MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, rect, sky, stars, times } from '../util.ts'

export const skull: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 8 : 1.2)
  const bone = mix(lighten(p.accent, 0.7), p.mid, 0.12)
  const hollow = darken(p.bg, 0.55)
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, p.bg, darken(p.bg, 0.4))
  if (detail >= 2) {
    art += [112, 86, 62].map((r) => circle(160 + jitter(rnd, 10), 82, r, p.mid, 'opacity=".14"')).join('')
  }
  if (detail >= 3) art += stars(fine, 14, lighten(p.mid, 0.4), 90)
  if (detail >= 2) {
    art += times(detail >= 4 ? 6 : 3, (i) => {
      const x = (i % 2 ? 250 : 18) + Math.floor(i / 2) * (i % 2 ? 22 : 24) + wob()
      const top = between(rnd, 124, 142)
      const stone = path(`M${n(x)} 170V${n(top)}a10 10 0 0 1 20 0V170z`, darken(p.mid, 0.55))
      return stone + (detail >= 3 ? line(`M${n(x + 10)} ${n(top - 3)}v14M${n(x + 5)} ${n(top + 2)}h10`, hollow, 2) : '')
    })
  }
  if (detail >= 1) {
    const angle = variant === 2 ? 20 : 33
    art += [angle, -angle].map((a) => {
      let b = rect(62, 85, 196, 14, darken(bone, 0.22), 'rx="7"')
      if (detail >= 2) b += [[66, 83], [66, 101], [254, 83], [254, 101]].map(([x, y]) => circle(x, y, 9, darken(bone, 0.22))).join('')
      return `<g transform="rotate(${n(a + wob())} 160 92)">${b}</g>`
    }).join('')
  }
  let head = rect(131, 96 + wob(), 58, 40, bone, 'rx="12"')
  head += path(`M110 84C108 ${n(18 + wob())} 212 ${n(18 + wob())} 210 84Q210 104 188 110H132Q110 104 110 84z`, bone)
  for (const x of [137, 183]) {
    head += `<ellipse cx="${x}" cy="80" rx="17" ry="${variant === 1 ? 12 : 17}" fill="${hollow}" transform="rotate(${x < 160 ? 14 : -14} ${x} 80)"/>`
    if (detail >= 1) head += circle(x + wob(), 81, 5, p.accent)
    if (detail >= 3) head += circle(x, 81, 10, p.accent, 'opacity=".3"')
  }
  if (detail >= 1) head += polygon([[160, 94], [151, 109 + wob()], [169, 109 + wob()]], hollow)
  if (detail >= 1) head += line(`M138 120H182${times(5, (i) => `M${142 + i * 9} 112v17`)}`, hollow, 2)
  if (detail >= 3) head += line(`M150 ${n(36 + wob())}l8 12-6 8 10 12`, darken(bone, 0.4), 1.4)
  if (detail >= 4) head += line('M120 74Q122 50 142 42', '#fff', 3, 'opacity=".6" stroke-linecap="round"')
  if (variant === 1) {
    head += path(`M114 52Q160 ${n(14 + wob())} 206 52L204 62Q160 40 116 62z`, p.accent)
    if (detail >= 2) head += path('M204 56l26 6-18 6 14 14-28-18z', darken(p.accent, 0.25))
  }
  if (variant === 2) {
    head += rect(130, 10, 60, 32, darken(p.mid, 0.6), 'rx="3"') + rect(108, 40, 104, 8, darken(p.mid, 0.6), 'rx="3"')
    if (detail >= 2) head += rect(130, 30, 60, 8, p.accent)
  }
  art += head
  art += rect(0, 168, 320, 12, darken(p.bg, 0.7))
  if (detail >= 3) art += times(5, () => `<ellipse cx="${n(fine() * 320)}" cy="${n(between(fine, 156, 174))}" rx="${n(between(fine, 30, 70))}" ry="6" fill="${lighten(p.mid, 0.3)}" opacity=".15"/>`)
  if (detail >= 4) art += times(18, () => circle(fine() * 320, between(fine, 30, 160), between(fine, 0.8, 2.2), p.accent, 'opacity=".7"'))
  return art
}
