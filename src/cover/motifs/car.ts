import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, polygon, rect, ridge, sky, stars, times } from '../util.ts'

const HORIZON = 100

function sideCar(c: DrawCtx) {
  const { p, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 7 : 1)
  const x = 160 + jitter(c.rnd, 20)
  let car = path(`M${n(x - 78)} 142v-16q4 -8 26 -10L${n(x - 26)} ${n(96 + wob())}H${n(x + 24)}L${n(x + 50)} 116q28 3 30 14v12z`, p.accent)
  if (detail >= 1) car += path(`M${n(x - 40)} 116L${n(x - 23)} 101H${n(x - 3)}v15zM${n(x + 3)} 101h18l18 15H${n(x + 3)}z`, darken(p.bg, 0.2))
  for (const wx of [x - 48, x + 48]) {
    const cy = 142 + wob()
    car += circle(wx, cy, 15, '#0c0c10')
    if (detail >= 1) car += circle(wx, cy, 6, lighten(p.mid, 0.5))
    if (detail >= 4) car += line(`M${n(wx - 11)} ${n(cy)}h22M${n(wx)} ${n(cy - 11)}v22M${n(wx - 8)} ${n(cy - 8)}l16 16M${n(wx + 8)} ${n(cy - 8)}l-16 16`, lighten(p.mid, 0.5), 1)
  }
  if (detail >= 2) car += rect(x + 70, 124, 10, 5, '#fff6c2') + rect(x - 79, 124, 7, 6, '#ff3b30')
  if (detail >= 3) car += line(`M${n(x - 70)} 129H${n(x + 68)}`, darken(p.accent, 0.45), 3) + path(`M${n(x - 78)} 120v-14h18v4h-10v10z`, darken(p.accent, 0.3))
  if (detail >= 4) car += polygon([[x + 80, 122], [x + 150, 112], [x + 150, 142], [x + 80, 130]], '#fff6c2', 'opacity=".18"')
  return car
}

function rearCar(c: DrawCtx) {
  const { p, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 7 : 1)
  let car = rect(96, 142, 24, 24, '#0c0c10', 'rx="5"') + rect(200, 142, 24, 24, '#0c0c10', 'rx="5"')
  car += path(`M116 120L${n(132 + wob())} 94H188L${n(204 + wob())} 120z`, darken(p.accent, 0.2))
  car += rect(92, 118 + wob(), 136, 34, p.accent, 'rx="9"')
  if (detail >= 1) car += polygon([[126, 118], [138, 100], [182, 100], [194, 118]], darken(p.bg, 0.2))
  if (detail >= 1) car += rect(100, 126, 30, 8, '#ff3b30') + rect(190, 126, 30, 8, '#ff3b30')
  if (detail >= 2) car += rect(144, 130, 32, 11, lighten(p.mid, 0.7))
  if (detail >= 3) car += rect(98, 108, 124, 6, darken(p.accent, 0.4)) + line('M116 114v8M204 114v8', darken(p.accent, 0.4), 4)
  if (detail >= 4) {
    car += [100, 190].map((x) => rect(x - 4, 122, 38, 16, '#ff3b30', 'opacity=".25"')).join('')
    car += circle(116, 148, 3.5, '#222') + circle(204, 148, 3.5, '#222') + line('M148 135.5h24', darken(p.bg, 0.3), 2)
  }
  return car
}

export const car: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant } = c
  const night = variant === 2
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, p.bg, mix(p.bg, p.mid, night ? 0.4 : 0.9))
  if (detail >= 2 && night) art += stars(fine, detail * 8, '#fff', 70)
  const sunX = 160 + (variant === 0 ? between(rnd, 40, 80) : jitter(rnd, 15))
  art += circle(sunX, 66, night ? 24 : 42, lighten(p.accent, night ? 0.6 : 0.15))
  if (detail >= 1) art += times(5, (i) => rect(sunX - 44, 62 + i * 9, 88, 1.5 + i, mix(p.bg, p.mid, night ? 0.3 : 0.7)))
  if (detail >= 3) art += ridge(rnd, HORIZON + 6, 22, 10, darken(p.mid, 0.5))
  art += rect(0, HORIZON, 320, 80, darken(p.bg, 0.4))
  art += polygon([[146, HORIZON], [174, HORIZON], [330, 180], [-10, 180]], darken(p.mid, 0.65))
  if (detail >= 1) art += line(`M146 ${HORIZON}L-10 180M174 ${HORIZON}L330 180`, p.accent, 2)
  if (detail >= 2) {
    art += [[103, 4, 1], [112, 8, 2], [126, 13, 3.5], [148, 20, 6]]
      .map(([y, len, w]) => rect(160 - w / 2, y, w, len, lighten(p.mid, 0.6))).join('')
  }
  if (detail >= 4) art += line(times(5, (i) => `M0 ${106 + i * i * 3.4}H${n(140 - i * 20)}M320 ${106 + i * i * 3.4}H${n(180 + i * 20)}`), p.mid, 0.7, 'opacity=".7"')
  if (detail >= 2) {
    art += line(times(detail * 3, () => {
      const left = variant === 0 || fine() > 0.5
      const x = left ? between(fine, 0, 55) : between(fine, 235, 285)
      return `M${n(x)} ${n(between(fine, 84, 160))}h${n(between(fine, 18, 40))}`
    }), lighten(p.accent, 0.5), 1.5, 'opacity=".65"')
  }
  return art + (variant === 1 ? rearCar(c) : night ? `<g transform="translate(320 0) scale(-1 1)">${sideCar(c)}</g>` : sideCar(c))
}
