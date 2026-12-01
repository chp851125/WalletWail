import type { DrawCtx, MotifFn } from '../types.ts'
import { between, circle, darken, jitter, lighten, line, mix, n, path, rect, sky, stars, times } from '../util.ts'

const oval = (x: number, y: number, rx: number, ry: number, fill: string, extra = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`

// (x, y) 為頭頂圓心，r 為半寬
function spook(c: DrawCtx, x: number, y: number, r: number) {
  const { p, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? r * 0.22 : r * 0.04)
  const body = lighten(p.mid, 0.82)
  const hem = y + r * 1.5
  let d = `M${n(x - r)} ${n(hem)}V${n(y)}a${n(r)} ${n(r)} 0 0 1 ${n(r * 2)} 0V${n(hem)}`
  for (let i = 0; i < 4; i++) d += `q${n(-r * 0.25)} ${n((i % 2 ? -0.35 : 0.4) * r + wob())} ${n(-r * 0.5)} 0`
  let art = ''
  if (detail >= 4) art += circle(x, y + r * 0.3, r * 1.55, body, 'opacity=".12"')
  if (detail >= 2) art += line(`M${n(x - r * 0.9)} ${n(y + r * 0.5)}q${n(-r * 0.55)} ${n(r * 0.1)} ${n(-r * 0.5)} ${n(-r * 0.35 + wob())}M${n(x + r * 0.9)} ${n(y + r * 0.5)}q${n(r * 0.55)} ${n(r * 0.1)} ${n(r * 0.5)} ${n(-r * 0.35 + wob())}`, body, r * 0.26, 'opacity=".8" stroke-linecap="round"')
  art += path(`${d}z`, body, 'opacity=".88"')
  if (detail >= 3) art += path(`M${n(x + r * 0.45)} ${n(y - r * 0.8)}Q${n(x + r * 1.05)} ${n(y)} ${n(x + r * 0.75)} ${n(hem)}H${n(x + r)}V${n(y)}Q${n(x + r * 0.9)} ${n(y - r * 0.6)} ${n(x + r * 0.45)} ${n(y - r * 0.8)}z`, p.mid, 'opacity=".4"')
  const ink = darken(p.bg, 0.55)
  art += [-0.36, 0.36].map((k) => oval(x + r * k + wob(), y + r * 0.05, r * 0.15, r * 0.22, ink)).join('')
  if (detail >= 1) art += oval(x, y + r * 0.55 + wob(), r * 0.17, r * (detail >= 2 ? 0.22 : 0.1), ink)
  if (detail >= 3) art += circle(x - r * 0.32, y - r * 0.04, r * 0.05, '#fff') + circle(x + r * 0.4, y - r * 0.04, r * 0.05, '#fff')
  return art
}

function tree(c: DrawCtx, x: number, s: number) {
  const { p, fine, detail, jank } = c
  const wob = () => jitter(fine, jank ? 9 : 3)
  const ink = darken(p.bg, 0.65)
  let art = line(`M${n(x)} 170Q${n(x + 4 * s)} 130 ${n(x - 2 * s)} ${n(82 + wob())}`, ink, 8, 'stroke-linecap="round"')
  art += line(`M${n(x)} 128Q${n(x + 22 * s)} 116 ${n(x + 34 * s)} ${n(88 + wob())}M${n(x - s)} 106Q${n(x - 20 * s)} 94 ${n(x - 24 * s)} ${n(68 + wob())}`, ink, 4, 'stroke-linecap="round"')
  if (detail >= 3) art += line(`M${n(x - 2 * s)} 84l${n(12 * s)} -22M${n(x + 24 * s)} 108l${n(20 * s)} 2M${n(x - 18 * s)} 92l${n(-16 * s)} -2M${n(x + 30 * s)} 96l${n(2 * s)} -20`, ink, 2, 'stroke-linecap="round"')
  return art
}

function lantern(c: DrawCtx, x: number, y: number) {
  const { p, detail } = c
  let art = ''
  if (detail >= 2) art += [26, 17].map((r) => circle(x, y + 10, r, p.accent, 'opacity=".18"')).join('')
  art += rect(x - 8, y, 16, 20, p.accent, `rx="3" stroke="${darken(p.bg, 0.5)}" stroke-width="2"`)
  if (detail >= 3) art += line(`M${n(x - 6)} ${n(y)}q6 -12 12 0M${n(x)} ${n(y + 2)}v16`, darken(p.bg, 0.5), 1.6) + circle(x, y + 11, 3.5, lighten(p.accent, 0.75))
  return art
}

export const ghost: MotifFn = (c) => {
  const { p, rnd, fine, detail, variant, jank } = c
  const wob = () => jitter(fine, jank ? 10 : 2)
  const moon = lighten(p.accent, 0.55)
  let art = ''
  if (detail >= 1) art += sky(`${c.uid}-sky`, darken(p.bg, 0.3), mix(p.bg, p.mid, 0.6))
  if (variant === 2) {
    if (detail >= 2) art += times(7, (i) => line(`M0 ${i * 28 + 8}H320`, darken(p.bg, 0.5), 1.5, 'opacity=".6"'))
    const x = 160 + jitter(rnd, 22)
    art += path(`M${n(x - 66)} 156V72a66 58 0 0 1 132 0V156z`, mix(p.bg, p.mid, 0.25), `stroke="${darken(p.mid, 0.35)}" stroke-width="9"`)
    if (detail >= 1) art += circle(x + 28, 52, 17, moon)
    art += spook(c, x - 8 + wob(), 80, 34)
    if (detail >= 1) art += line(`M${n(x)} 16V156M${n(x - 64)} 94H${n(x + 64)}`, darken(p.mid, 0.35), 3.5, 'opacity=".75"')
    if (detail >= 1) art += rect(x - 80, 154, 160, 10, darken(p.mid, 0.15))
    if (detail >= 3) art += [-1, 1].map((s) => path(`M${n(x + s * 78)} 12q${s * -22} 62 ${s * 6} 142h${s * 22}V12z`, darken(p.accent, 0.5))).join('')
    if (detail >= 2) art += lantern(c, x > 160 ? 46 : 274, 112)
    if (detail >= 4) art += line(`M${n(x - 76)} 10h38q-8 14-38 34M${n(x - 76)} 10l30 26M${n(x - 62)} 10q0 18-14 22`, '#fff', 0.8, 'opacity=".5"')
  } else {
    const mx = (rnd() < 0.5 ? 70 : 250) + jitter(rnd, 10)
    if (detail >= 2) art += circle(mx, 52, 50, moon, 'opacity=".18"')
    art += circle(mx, 52, 36, moon)
    if (detail >= 4) art += circle(mx - 10, 42, 7, darken(moon, 0.12)) + circle(mx + 12, 62, 9, darken(moon, 0.12))
    if (detail >= 3) art += stars(fine, 18, '#fff', 100)
    if (detail >= 2) art += tree(c, mx < 160 ? 282 : 38, mx < 160 ? 1 : -1)
    if (detail >= 4) art += tree(c, mx < 160 ? 16 : 304, mx < 160 ? 0.7 : -0.7)
    if (detail >= 1) art += path(`M-10 190V156Q80 ${n(142 + wob())} 165 158T330 150V190z`, darken(p.bg, 0.55))
    if (variant === 0) {
      const x = 160 + jitter(rnd, 20)
      art += spook(c, x, 78, 42)
      if (detail >= 2) art += lantern(c, x + 62, 100 + wob())
    } else {
      art += spook(c, 108 + jitter(rnd, 14), 80, 30) + spook(c, 202 + jitter(rnd, 14), 100, 24)
      if (detail >= 1) art += spook(c, 160 + jitter(rnd, 10), 50, 17)
      if (detail >= 3) art += spook(c, 258 + wob(), 62, 13) + spook(c, 56 + wob(), 120, 14)
      if (detail >= 2) art += lantern(c, 154, 122 + wob())
    }
  }
  if (detail >= 2) art += times(detail * 2, () => oval(fine() * 320, between(fine, 148, 176), between(fine, 36, 80), between(fine, 4, 9), lighten(p.mid, 0.5), 'opacity=".14"'))
  return art
}
