import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, rect, sky, stars, times } from '../util.ts'

function face(c: DrawCtx) {
  const { p, rnd, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 9 : 1)
  const x = 160 + jitter(rnd, 18)
  const fur = mix(p.mid, p.accent, 0.3 + rnd() * 0.3)
  const ink = darken(p.bg, 0.55)
  let art = path(`M${n(x - 62)} 76L${n(x - 56 + wob())} ${n(18 + wob())}L${n(x - 18)} 48zM${n(x + 62)} 76L${n(x + 56 + wob())} ${n(18 + wob())}L${n(x + 18)} 48z`, fur)
  if (detail >= 2) art += path(`M${n(x - 54)} 60L${n(x - 51)} 30L${n(x - 29)} 49zM${n(x + 54)} 60L${n(x + 51)} 30L${n(x + 29)} 49z`, lighten(p.accent, 0.4))
  art += `<ellipse cx="${n(x)}" cy="96" rx="68" ry="${n(56 + wob())}" fill="${fur}"/>`
  if (detail >= 3) art += line(`M${n(x)} 42v18M${n(x - 15)} 44l4 14M${n(x + 15)} 44l-4 14M${n(x - 66)} 90h16M${n(x + 66)} 90h-16`, darken(fur, 0.3), 3.5, 'stroke-linecap="round"')
  const eye = (ex: number) => `M${n(ex - 15)} 87Q${n(ex)} ${n(70 + wob())} ${n(ex + 15)} 87Q${n(ex)} ${n(101 + wob())} ${n(ex - 15)} 87z`
  art += path(eye(x - 28) + eye(x + 28), lighten(p.accent, 0.55))
  if (detail >= 1) {
    for (const ex of [x - 28, x + 28]) art += `<ellipse cx="${n(ex)}" cy="86" rx="3.5" ry="10" fill="${ink}"/>`
    art += polygon([[x - 7, 107], [x + 7, 107], [x, 115]], lighten('#e9708a', 0.2))
  }
  if (detail >= 2) {
    art += line(`M${n(x)} 115v6q-6 8-14 2M${n(x)} 121q6 8 14 2`, ink, 1.8)
    art += line([-1, 1].map((s) => times(3, (i) => `M${n(x + s * 24)} ${111 + i * 6}L${n(x + s * 88)} ${n(100 + i * 13 + wob())}`)).join(''), lighten(p.accent, 0.75), 1.1)
  }
  if (detail >= 3) art += circle(x - 24, 81, 2.4, '#fff') + circle(x + 32, 81, 2.4, '#fff')
  if (detail >= 4) art += [-44, 44].map((d) => circle(x + d, 113, 9, '#e9708a', 'opacity=".35"')).join('')
  return art
}

// 坐姿背影剪影，(x, y) 為底部中央
function sitting(c: DrawCtx, x: number, y: number) {
  const { p, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 9 : 1)
  const ink = darken(p.bg, 0.65)
  const rim = `stroke="${lighten(p.accent, 0.35)}" stroke-width="1.6"`
  let art = ''
  if (detail >= 1) art += line(`M${n(x + 18)} ${n(y - 6)}q${n(34 + wob())} 8 30 -18t8 -24`, ink, 7, 'stroke-linecap="round"')
  art += path(`M${n(x - 24)} ${n(y)}Q${n(x - 30)} ${n(y - 30)} ${n(x - 10)} ${n(y - 44)}H${n(x + 10)}Q${n(x + 30)} ${n(y - 30)} ${n(x + 24)} ${n(y)}z`, ink, rim)
  art += path(`M${n(x - 17)} ${n(y - 56)}L${n(x - 16 + wob())} ${n(y - 78)}L${n(x - 5)} ${n(y - 68)}H${n(x + 5)}L${n(x + 16 + wob())} ${n(y - 78)}L${n(x + 17)} ${n(y - 56)}Q${n(x + 18)} ${n(y - 38)} ${n(x)} ${n(y - 38)}Q${n(x - 18)} ${n(y - 38)} ${n(x - 17)} ${n(y - 56)}z`, ink, rim)
  if (detail >= 3) art += line(`M${n(x - 12)} ${n(y - 48)}l-16 -2M${n(x - 12)} ${n(y - 44)}l-15 4M${n(x + 12)} ${n(y - 48)}l16 -2M${n(x + 12)} ${n(y - 44)}l15 4`, lighten(p.accent, 0.5), 0.9)
  return art
}

const paw = (x: number, y: number, s: number, color: string) =>
  circle(x, y, s, color) + times(3, (i) => circle(x + (i - 1) * s * 1.15, y - s * (i === 1 ? 1.6 : 1.3), s * 0.48, color))

export const cat: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 9 : 1.5)
  const moon = lighten(p.accent, 0.5)
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, p.bg, mix(p.bg, p.mid, variant === 0 ? 0.65 : 0.45))
  if (variant === 0) {
    if (detail >= 2) art += [104, 82].map((r) => circle(160, 92, r, p.accent, 'opacity=".09"')).join('')
    art += face(c)
  } else if (variant === 1) {
    const x = 154 + jitter(rnd, 20)
    if (detail >= 2) art += stars(fine, detail * 9, '#fff', 160)
    art += path(`M${n(x - 40)} 22C${n(x - 106)} 66 ${n(x - 54)} 178 ${n(x + 62)} ${n(136 + wob())}C${n(x - 20)} 144 ${n(x - 66)} 84 ${n(x - 40)} 22z`, moon)
    art += sitting(c, x + 2, 134)
    if (detail >= 3) art += circle(x - 52, 84, 5, darken(moon, 0.15)) + circle(x - 34, 122, 7, darken(moon, 0.15))
    if (detail >= 4) art += line(`M${n(x - 40)} 22V0M${n(x + 62)} 136v18`, moon, 1) + circle(x + 62, 158, 4, p.accent)
  } else {
    const x = 118 + jitter(rnd, 20)
    if (detail >= 3) art += stars(fine, 20, '#fff', 90)
    if (detail >= 2) art += circle(236, 54, 44, moon, 'opacity=".2"')
    art += circle(236, 54, 31, moon)
    if (detail >= 4) art += circle(226, 46, 6, darken(moon, 0.12)) + circle(246, 66, 8, darken(moon, 0.12))
    art += polygon([[x - 108, 180], [x - 108, 160], [x, 124 + wob()], [x + 120, 158], [x + 120, 180]], darken(p.mid, 0.45))
    if (detail >= 1) art += line(`M${n(x - 108)} 160L${n(x)} 124L${n(x + 120)} 158`, lighten(p.mid, 0.25), 3)
    if (detail >= 2) art += rect(x + 66, 118, 20, 28, darken(p.mid, 0.55)) + rect(x + 62, 114, 28, 7, darken(p.mid, 0.3))
    if (detail >= 3) art += times(7, (i) => rect(x - 90 + i * 30, 168, 11, 12, i % 3 ? darken(p.bg, 0.4) : p.accent))
    art += sitting(c, x, 128)
  }
  if (detail >= 2) {
    const side = rnd() < 0.5 ? 0 : 1
    art += times(detail - 1, (i) => paw(side ? 22 + i * 18 : 298 - i * 18, 30 + (i % 2) * 14 + wob(), 5, lighten(p.mid, 0.45)))
    // 毛線球
    const bx = side ? 284 : 36
    art += circle(bx, 150, 13, p.accent) + line(`M${bx - 11} 144q12 2 18 14M${bx - 5} 138q14 6 16 18M${bx - 13} 152q10 0 14 9M${bx + 8} 160q10 12 ${side ? -24 : 24} 8`, darken(p.accent, 0.35), 1.4)
  }
  if (detail >= 3) {
    const fx = between(rnd, 34, 52)
    const fy = 112
    art += line(`M${n(fx - 18)} ${fy}h32${times(4, (i) => `M${n(fx - 11 + i * 7)} ${fy - 8}l4 8-4 8`)}M${n(fx - 18)} ${fy}l-8 -6v12z`, lighten(p.mid, 0.6), 1.8) + circle(fx + 19, fy, 5, lighten(p.mid, 0.6))
  }
  if (detail >= 4) art += times(9, () => paw(between(fine, 10, 310), between(fine, 20, 168), between(fine, 1.8, 3), lighten(p.mid, 0.3)))
  return art
}
