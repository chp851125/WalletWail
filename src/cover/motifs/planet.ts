import { sigBucket, skyBg } from '../kit.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, polygon, rect, stars, times, xform } from '../util.ts'

interface Opts { r: number; bands: number; rings: number; tilt: number; moons: number; craters: number; nebula: boolean; orbit: boolean }
type Scene = (c: DrawCtx, o: Opts) => string

// 條紋與陰影以 clipPath 限制在球內；id 帶遊戲前綴，tag 區分同位置的球
function ball(c: DrawCtx, x: number, y: number, r: number, base: string, bands: number, craters: number, tag = 0): string {
  const id = `${c.uid}-pl${Math.round(x * 7 + y * 13 + r * 17)}-${tag}`
  let s = circle(x, y, r, base)
  if (c.detail >= 1) {
    s += `<clipPath id="${id}"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/></clipPath><g clip-path="url(#${id})">`
    s += times(Math.min(bands, c.detail * 2 + 1), (i) => rect(x - r, y - r + ((i + 0.5) * 2 * r) / Math.max(1, bands) + c.r(-3, 3), 2 * r, ((r * 2) / Math.max(1, bands)) * c.r(0.3, 0.7), i % 2 ? c.p2.c : c.p2.a, `opacity="${n(c.r(0.3, 0.6))}"`))
    s += times(Math.min(craters, c.detail * 3), () => {
      const a = c.r(0, 6.28)
      const d = c.r(0, r * 0.75)
      return circle(x + Math.cos(a) * d, y + Math.sin(a) * d, c.r(r * 0.06, r * 0.18), darken(base, 0.25), 'opacity=".55"')
    })
    if (c.detail >= 2) s += circle(x + r * 0.55, y + r * 0.2, r, darken(base, 0.55), 'opacity=".38"')
    s += '</g>'
    if (c.detail >= 2) s += circle(x - r * 0.3, y - r * 0.3, r * 0.4, lighten(base, 0.4), 'opacity=".18"')
  }
  return s
}
const ringAt = (c: DrawCtx, x: number, y: number, r: number, count: number, tilt: number, front: boolean) =>
  times(Math.min(count, c.detail + 1), (i) => {
    const rx = r * (1.45 + i * 0.28)
    const col = i % 2 ? c.p2.a : lighten(c.p.accent, 0.4)
    return `<g transform="rotate(${n(tilt)} ${n(x)} ${n(y)})">${path(front ? `M${n(x - rx)} ${n(y)}A${n(rx)} ${n(rx * 0.28)} 0 0 0 ${n(x + rx)} ${n(y)}` : `M${n(x - rx)} ${n(y)}A${n(rx)} ${n(rx * 0.28)} 0 0 1 ${n(x + rx)} ${n(y)}`, 'none', `stroke="${col}" stroke-width="${n(3.5 - i * 0.7)}" opacity=".85"`)}</g>`
  })
const moon = (c: DrawCtx, x: number, y: number, r: number) =>
  circle(x, y, r, lighten(c.p.mid, 0.5)) + (c.detail >= 2 ? circle(x - r * 0.3, y - r * 0.2, r * 0.3, darken(c.p.mid, 0.1), 'opacity=".5"') : '')
const space = (c: DrawCtx, o: Opts, dens = 1) =>
  skyBg(c, darken(c.p.bg, 0.5), c.p.bg) + (c.detail >= 1 ? stars(c.rnd, Math.round((10 + c.detail * 10) * dens), '#fff', 170) : '') +
  (o.nebula && c.detail >= 2 ? times(3, () => circle(c.r(20, 300), c.r(20, 150), c.r(40, 80), c.choice([c.p2.a, c.p2.b, c.p2.c]), 'opacity=".12"')) : '')
const orbitLine = (c: DrawCtx, x: number, y: number, rx: number, ry: number, on: boolean) =>
  on && c.detail >= 1 ? ellipse(x, y, rx, ry, 'none', `stroke="#fff" stroke-width=".8" stroke-dasharray="3 3" opacity=".35"`) : ''

const scenes: Scene[] = [
  // 0 氣態巨行星加環
  (c, o) => {
    const x = c.r(130, 190)
    const y = c.r(80, 100)
    return space(c, o) + ringAt(c, x, y, o.r, Math.max(1, o.rings), o.tilt, false) + ball(c, x, y, o.r, c.p.accent, o.bands, 0) + ringAt(c, x, y, o.r, Math.max(1, o.rings), o.tilt, true) +
      times(Math.min(o.moons, c.detail + 1), (i) => moon(c, c.r(20, 300), c.r(20, 150) + i, c.r(3, 7)))
  },
  // 1 岩石行星坑洞
  (c, o) => space(c, o) + ball(c, c.r(120, 200), c.r(80, 100), o.r * 1.15, mix(c.p.mid, c.p2.a, 0.4), 0, o.craters + 4) + (c.detail >= 3 ? ringAt(c, 160, 90, o.r, o.rings, o.tilt, true) : ''),
  // 2 雙行星
  (c, o) => space(c, o) + ball(c, c.r(70, 110), c.r(60, 100), o.r * 1.1, c.p.accent, o.bands, 0) + ball(c, c.r(210, 260), c.r(90, 130), o.r * c.r(0.5, 0.8), c.p2.b, 0, o.craters) +
    (c.detail >= 2 ? ringAt(c, 240, 110, o.r * 0.6, o.rings, o.tilt, true) : '') + orbitLine(c, 160, 100, 140, 40, o.orbit),
  // 3 行星與衛星軌道
  (c, o) => {
    const x = 160 + c.r(-30, 30)
    const y = c.r(85, 100)
    const k = Math.max(1, Math.min(o.moons, c.detail + 1))
    return space(c, o) + times(k, (i) => orbitLine(c, x, y, o.r * (1.6 + i * 0.5), o.r * (0.5 + i * 0.15), o.orbit || i === 0)) + ball(c, x, y, o.r, c.p.accent, o.bands, o.craters) +
      times(k, (i) => moon(c, x + Math.cos(i * 2.1 + 1) * o.r * (1.6 + i * 0.5), y + Math.sin(i * 2.1 + 1) * o.r * (0.5 + i * 0.15), c.r(3, 7)))
  },
  // 4 地表看行星升起
  (c, o) => {
    const x = c.r(100, 220)
    return space(c, o, 0.6) + ball(c, x, c.r(110, 130), o.r * 1.5, c.p.accent, o.bands, 0) + (c.detail >= 2 ? ringAt(c, x, 120, o.r * 1.5, o.rings, o.tilt, true) : '') +
      polygon([[-5, 190], [-5, 150], [60, 140], [140, 155], [230, 138], [325, 152], [325, 190]], darken(c.p.mid, 0.55)) + (c.detail >= 2 ? times(Math.min(o.craters, 5), () => ellipse(c.r(20, 300), c.r(160, 180), c.r(8, 20), c.r(2, 4), darken(c.p.bg, 0.5))) : '')
  },
  // 5 殖民地圓頂與行星表面
  (c, o) => {
    const dx = c.r(110, 200)
    const dome = path(`M${n(dx - 36)} 150A36 36 0 0 1 ${n(dx + 36)} 150z`, c.p2.c, 'opacity=".55"') + (c.detail >= 1 ? rect(dx - 8, 126, 16, 24, lighten(c.p.accent, 0.3)) : '') +
      (c.detail >= 3 ? times(3, (i) => rect(dx - 26 + i * 20, 138, 8, 12, c.p2.a)) : '')
    return space(c, o, 0.8) + ball(c, c.r(40, 90), c.r(36, 56), o.r * 0.6, c.p2.a, o.bands, 0) + polygon([[-5, 190], [-5, 150], [90, 146], [320, 152], [325, 190]], darken(c.p.mid, 0.4)) + dome +
      (c.detail >= 2 ? times(c.ri(2, 3), () => line(`M${n(c.r(10, 300))} 165h${n(c.r(10, 24))}`, lighten(c.p.mid, 0.2), 2)) : '')
  },
  // 6 彗星掠過
  (c, o) => {
    const y = c.r(30, 70)
    const x = c.r(200, 270)
    const tail = polygon([[x, y - 6], [x, y + 6], [x - c.r(150, 220), y + c.r(50, 90)]], lighten(c.p.accent, 0.5), 'opacity=".3"') + (c.detail >= 2 ? polygon([[x, y - 3], [x, y + 3], [x - c.r(90, 140), y + c.r(30, 60)]], '#fff', 'opacity=".5"') : '')
    return space(c, o) + ball(c, c.r(60, 120), c.r(110, 140), o.r * 0.9, c.p.accent, o.bands, 0) + tail + circle(x, y, c.r(5, 8), '#fff') + (c.detail >= 3 ? circle(x, y, 14, '#fff', 'opacity=".2"') : '')
  },
  // 7 裂開的行星
  (c, o) => {
    const x = c.r(130, 190)
    const y = c.r(80, 100)
    const half = (side: number) => xform(x + side * c.r(4, 12), y + side * c.r(2, 8), 1, side * c.r(4, 14), ball(c, 0, 0, o.r, mix(c.p.mid, c.p.accent, 0.5), o.bands, o.craters, side > 0 ? 1 : 2))
    return space(c, o) + circle(x, y, o.r * 1.4, c.p2.a, 'opacity=".12"') + half(-1) + half(1) + line(`M${n(x - o.r * 0.6)} ${n(y - o.r * 0.9)}L${n(x + 4)} ${n(y)}L${n(x - 6)} ${n(y + o.r)}`, '#fff', 2.5, 'opacity=".8"') +
      (c.detail >= 2 ? times(Math.min(10, o.craters + 4), () => circle(x + c.r(-o.r * 1.6, o.r * 1.6), y + c.r(-o.r * 1.3, o.r * 1.3), c.r(1.5, 4), c.p2.c)) : '')
  },
]

export const planet: MotifFn = (c) => {
  const o: Opts = {
    r: c.r(26, 50), bands: c.ri(3, 9), rings: c.ri(0, 3), tilt: c.r(-30, 30), moons: c.ri(0, 4), craters: c.ri(0, 9), nebula: c.chance(0.6), orbit: c.chance(0.6),
  }
  c.sig('scene', c.variant)
  c.sig('radius', sigBucket(o.r, 6))
  c.sig('bands', o.bands)
  c.sig('rings', o.rings)
  c.sig('tilt', sigBucket(o.tilt, 15))
  c.sig('moons', o.moons)
  c.sig('craters', sigBucket(o.craters, 3))
  c.sig('nebula', o.nebula)
  c.sig('orbit', o.orbit)
  return scenes[c.variant](c, o)
}
