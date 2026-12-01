import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, rect, sky, times } from '../util.ts'

const oval = (x: number, y: number, rx: number, ry: number, fill: string, extra = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`

function ramen(c: DrawCtx, x: number) {
  const { p, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 9 : 1.5)
  let art = ''
  if (detail >= 2) art += rect(x + 20, 30, 12, 58, '#26382a', `transform="rotate(14 ${n(x + 26)} 60)"`)
  art += oval(x, 86, 82, 24, '#e2a653', `stroke="${lighten(p.accent, 0.6)}" stroke-width="5"`)
  if (detail >= 1) art += line(times(detail + 2, (i) => `M${n(x - 56 + i * 7)} ${n(76 + i * 4)}q14 ${n(-9 + wob())} 28 0t28 0t28 0`), '#f6dc8c', 2.2)
  if (detail >= 2) {
    art += oval(x - 32, 80, 17, 12, '#fff8e8') + circle(x - 32, 80, 6.5, '#f29a1f')
    art += oval(x + 40, 87, 22, 11, '#b9705a') + line(`M${n(x + 26)} 87q14 -9 28 0q-14 7-21 0`, '#f0c9b0', 2)
  }
  if (detail >= 3) art += times(9, () => circle(x + jitter(fine, 52), 88 + jitter(fine, 11), 2.4, '#4f9a46'))
  art += path(`M${n(x - 82)} 88Q${n(x - 76)} 146 ${n(x - 30)} 152H${n(x + 30)}Q${n(x + 76)} 146 ${n(x + 82)} 88Q${n(x)} 132 ${n(x - 82)} 88z`, p.accent)
  if (detail >= 3) art += rect(x - 30, 151, 60, 7, darken(p.accent, 0.3)) + line(`M${n(x - 66)} 118Q${n(x)} 148 ${n(x + 66)} 118`, lighten(p.accent, 0.55), 4, 'stroke-dasharray="12 7"')
  if (detail >= 2) art += line(`M${n(x + 22)} 92L${n(x + 124)} ${n(36 + wob())}M${n(x + 34)} 96L${n(x + 128)} ${n(48 + wob())}`, '#c79a63', 3.6, 'stroke-linecap="round"')
  if (detail >= 3) art += line(times(detail, (i) => `M${n(x - 44 + i * 24)} 54q-10 -9 0 -18t0 -18`), '#fff', 2.6, 'opacity=".5" stroke-linecap="round"')
  return art
}

function burger(c: DrawCtx, x: number) {
  const { fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 9 : 1.5)
  const bun = '#d9913f'
  let art = path(`M${n(x - 66)} 130H${n(x + 66)}Q${n(x + 66)} 150 ${n(x + 48)} 150H${n(x - 48)}Q${n(x - 66)} 150 ${n(x - 66)} 130z`, bun)
  art += rect(x - 70, 108 + wob(), 140, 22, '#6b3a24', 'rx="11"')
  if (detail >= 1) art += polygon([[x - 66, 102], [x + 66, 102], [x + 66, 110], [x + 34 + wob(), 126], [x + 14, 110], [x - 66, 110]], '#f7c531')
  if (detail >= 2) {
    let d = `M${n(x - 74)} 98`
    for (let i = 0; i < 8; i++) d += `q9 ${n((i % 2 ? -8 : 12) + wob())} 18.5 0`
    art += path(`${d}v6H${n(x - 74)}z`, '#6fb544')
  }
  if (detail >= 3) art += rect(x - 62, 90, 124, 9, '#d94a3a', 'rx="4"')
  art += path(`M${n(x - 68)} 90C${n(x - 66)} ${n(28 + wob())} ${n(x + 66)} ${n(28 + wob())} ${n(x + 68)} 90Q${n(x)} 100 ${n(x - 68)} 90z`, bun)
  if (detail >= 1) art += times(detail * 4, (i) => oval(x - 40 + (i % 6) * 16 + jitter(fine, 5), 54 + Math.floor(i / 6) * 11 + jitter(fine, 3), 3.2, 1.8, '#fdeec4'))
  if (detail >= 3) art += line(`M${n(x - 54)} 72Q${n(x - 40)} 50 ${n(x - 14)} 48`, '#fff', 3.5, 'opacity=".4" stroke-linecap="round"')
  if (detail >= 4) art += rect(x - 1.5, 24, 3, 26, '#c79a63') + path(`M${n(x + 1)} 24l22 7-22 8z`, c.p.accent)
  return art
}

function cake(c: DrawCtx, x: number) {
  const { p, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 9 : 1.5)
  const sponge = '#f2cd85'
  const cream = lighten(p.accent, 0.8)
  let art = polygon([[x - 76, 90], [x + 44, 90], [x + 44, 148], [x - 76, 148]], sponge)
  art += polygon([[x - 76, 90], [x + 6 + wob(), 54], [x + 76, 62 + wob()], [x + 44, 90]], cream)
  if (detail >= 1) art += polygon([[x + 44, 90], [x + 76, 62], [x + 76, 120], [x + 44, 148]], darken(sponge, 0.2))
  if (detail >= 1) art += rect(x - 76, 113, 120, 9, cream)
  if (detail >= 2) {
    art += polygon([[x + 44, 113], [x + 76, 85], [x + 76, 94], [x + 44, 122]], darken(cream, 0.15))
    let d = `M${n(x - 76)} 90H${n(x + 44)}v5`
    for (let i = 0; i < 6; i++) d += `q-10 ${n(15 + jitter(fine, 8))} -20 0`
    art += path(`${d}z`, cream)
  }
  if (detail >= 3) art += rect(x - 76, 134, 120, 5, p.accent) + times(8, () => circle(x + between(fine, -70, 38), between(fine, 124, 132), 2, '#c9463d'))
  art += circle(x + 14, 60 + wob(), 13, '#d63649')
  if (detail >= 1) art += line(`M${n(x + 14)} 50q4 -18 20 -22`, '#4f7d33', 2.2)
  if (detail >= 2) art += circle(x + 9, 55, 3.5, '#fff', 'opacity=".65"')
  if (detail >= 4) art += times(4, (i) => circle(x - 46 + i * 24, 82 - i * 5, 7, '#fff', 'opacity=".9"'))
  return art
}

export const food: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant } = c
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-wall`, mix(p.bg, p.mid, 0.3), mix(p.mid, p.accent, 0.15))
  if (detail >= 1) art += rect(0, 112, 320, 68, darken(p.mid, 0.12))
  if (detail >= 2) {
    // 桌巾格紋：直向梯形做出透視，橫向色帶越近越寬
    art += path(times(9, (i) => `M${n(14 + i * 36)} 112h18L${n(-8 + i * 42 + 21)} 180h-21z`), lighten(p.mid, 0.45), 'opacity=".35"')
    art += path('M0 118h320v8H0zM0 138h320v11H0zM0 164h320v14H0z', lighten(p.mid, 0.45), 'opacity=".3"')
  }
  if (detail >= 3) art += [90, 64].map((r) => circle(160, 82, r, lighten(p.accent, 0.4), 'opacity=".1"')).join('')
  const x = 160 + jitter(rnd, 16)
  if (detail >= 2) art += oval(x, 150, variant === 0 ? 72 : 100, 12, '#000', 'opacity=".22"')
  if (detail >= 4 && variant !== 0) art += oval(x, 149, 108, 15, lighten(p.mid, 0.8))
  art += [ramen, burger, cake][variant](c, x)
  if (detail >= 3) {
    art += times((detail - 2) * 14, () => {
      const sx = between(fine, 10, 310)
      return circle(sx, between(fine, 152, 176), between(fine, 0.8, 2.2), sx % 2 > 1 ? p.accent : lighten(p.accent, 0.7))
    })
  }
  if (detail >= 4) art += times(5, () => {
    const sx = between(fine, 20, 300)
    const sy = between(fine, 20, 70)
    return line(`M${n(sx - 5)} ${n(sy)}h10M${n(sx)} ${n(sy - 5)}v10`, lighten(p.accent, 0.7), 1.2)
  })
  return art
}
