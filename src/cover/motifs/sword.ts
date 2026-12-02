import { sigBucket } from '../kit.ts'
import { crownP } from '../props.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, polygon, rect, times, xform } from '../util.ts'
import { backdrop, bannerAt, drawSword as sw, groundBand, rock, type Backdrop, type BladeKind, type GuardKind, type SwordOpts } from './swordParts.ts'

type Scene = (c: DrawCtx, o: SwordOpts) => string

const sparkBurst = (c: DrawCtx, x: number, y: number, count: number) =>
  c.detail >= 2 ? times(count, (i) => {
    const a = (Math.PI * 2 * i) / count + c.r(-0.2, 0.2)
    const l = c.r(8, 22)
    return line(`M${n(x)} ${n(y)}l${n(Math.cos(a) * l)} ${n(Math.sin(a) * l)}`, i % 2 ? c.p2.a : '#fff', 1.4, 'stroke-linecap="round"')
  }) : ''

const scenes: Scene[] = [
  // 0 石中劍
  (c, o) => {
    const x = c.r(130, 190)
    const stones = times(Math.min(o.stones, c.detail + 1), (i) => rock(c, x + (i - o.stones / 2) * c.r(30, 50), 160, c.r(26, 46)))
    return backdrop(c, o) + groundBand(c, 150) + stones + xform(x, 118, c.r(1.2, 1.6), c.r(-6, 6), sw(c, o, 64)) +
      (c.detail >= 3 ? ellipse(x, 100, 40, 60, c.p2.a, 'opacity=".12"') : '') + sparkBurst(c, x, 60, o.sparks)
  },
  // 1 雙劍交叉加盾
  (c, o) => {
    const rot = c.r(28, 48)
    const shield = path('M-24 -26H24V4Q24 28 0 38Q-24 28 -24 4z', c.p.mid, `stroke="${lighten(c.p.accent, 0.5)}" stroke-width="3"`) +
      (c.detail >= 2 ? line('M0 -26V36M-24 0H24', c.p.accent, 2.5) : '') + (c.detail >= 3 ? circle(0, 0, 7, c.p2.b) : '')
    return backdrop(c, o) + (c.detail >= 1 ? xform(160, 100, 1.4, -rot, sw(c, o, 74)) : '') + xform(160, 100, 1.4, rot, sw(c, o, 74)) + xform(160, 96, c.r(1.4, 1.9), 0, shield) +
      (c.detail >= 3 ? bannerAt(c, c.r(40, 70), 150, 60) : '') + sparkBurst(c, 160, 40, o.sparks)
  },
  // 2 單劍直立加旗幟
  (c, o) => backdrop(c, o) + groundBand(c, 152) + xform(c.r(140, 180), 120, c.r(1.4, 1.9), c.r(-3, 3), sw(c, o, 70)) +
    (o.banner || c.detail >= 1 ? bannerAt(c, c.r(210, 260), 152, c.r(70, 100)) : '') + (c.detail >= 2 ? bannerAt(c, c.r(50, 90), 152, c.r(50, 80)) : '') + sparkBurst(c, 160, 40, o.sparks),
  // 3 戰場劍陣
  (c, o) => backdrop(c, o) + times(Math.min(o.count + 1, c.detail * 2 + 2), (i) => {
    const sz = c.r(0.7, 1.4)
    return xform(30 + i * c.r(40, 56), 165 + c.r(-6, 6), sz, c.r(-25, 25), sw(c, o, 58))
  }) + groundBand(c, 158) + (c.detail >= 2 ? times(5, () => circle(c.r(10, 310), c.r(120, 160), c.r(8, 22), '#999', 'opacity=".18"')) : '') + (c.detail >= 3 ? bannerAt(c, c.r(30, 290), 160, 90) : ''),
  // 4 劍與皇冠
  (c, o) => backdrop(c, o) + xform(160, 128, c.r(1.2, 1.5), 0, sw(c, o, 62)) + crownP(c, 160 + c.r(-6, 6), 62, c.r(34, 50)) +
    (c.detail >= 2 ? ellipse(160, 150, 60, 8, darken(c.p.bg, 0.5), 'opacity=".5"') : '') + sparkBurst(c, 160, 40, o.sparks),
  // 5 巨劍斜劈與火花
  (c, o) => {
    const a = c.r(25, 55)
    const slash = c.detail >= 1 ? path(`M40 ${n(150 - a)}Q160 ${n(40 + a)} 290 ${n(40 + a)}`, 'none', `stroke="${lighten(c.p.accent, 0.6)}" stroke-width="${n(c.r(5, 9))}" opacity=".35" stroke-linecap="round"`) : ''
    return backdrop(c, o) + slash + xform(c.r(140, 190), c.r(110, 130), c.r(1.5, 2.1), a, sw(c, { ...o, blade: o.blade === 'rapier' ? 'great' : o.blade }, 84)) +
      sparkBurst(c, c.r(210, 260), c.r(120, 150), Math.max(o.sparks, 4)) + groundBand(c, 162)
  },
  // 6 折劍紀念碑
  (c, o) => {
    const x = c.r(120, 200)
    const stump = xform(x, 138, c.r(2, 2.6), c.r(-4, 4), sw(c, o, 30))
    const shard = c.detail >= 1 ? xform(x + c.r(34, 60), 162, 1.3, c.r(70, 110), polygon([[-6, 0], [-4, -34], [0, -42], [6, 0]], '#dfe8f0')) : ''
    return backdrop(c, o) + groundBand(c, 152) + times(Math.min(o.stones, c.detail + 1), (i) => rock(c, x + (i - 1) * c.r(30, 48), 158, c.r(24, 40))) + stump + shard +
      (c.detail >= 3 ? times(4, (i) => circle(x - 50 + i * 30 + c.r(-6, 6), c.r(40, 90), c.r(1, 2.4), '#fff', 'opacity=".6"')) : '')
  },
  // 7 劍刃特寫與倒影
  (c, o) => {
    const x = c.r(120, 200)
    const big = xform(x, 104, c.r(1.2, 1.5), c.r(-4, 4), sw(c, o, 56))
    return backdrop(c, o) + rect(0, 120, 320, 70, mix(c.p.mid, c.p.bg, 0.4), 'opacity=".85"') +
      (c.detail >= 1 ? `<g opacity=".28">${xform(x, 136, c.r(1.2, 1.5), 180, sw(c, o, 56))}</g>` : '') + big +
      (c.detail >= 2 ? line('M0 128H320', '#fff', 0.8, 'opacity=".4"') : '') + sparkBurst(c, x, 30, o.sparks)
  },
]

export const sword: MotifFn = (c) => {
  const o: SwordOpts = {
    count: c.ri(1, 5), blade: c.choice(['straight', 'curved', 'great', 'rapier'] as BladeKind[]), guard: c.choice(['bar', 'wing', 'round'] as GuardKind[]),
    gem: c.chance(0.6), stones: c.ri(1, 3), banner: c.chance(0.5), sparks: c.ri(3, 10), bg: c.choice(['sunset', 'night', 'dust'] as Backdrop[]),
  }
  c.sig('scene', c.variant)
  c.sig('count', o.count)
  c.sig('blade', o.blade)
  c.sig('guard', o.guard)
  c.sig('gem', o.gem)
  c.sig('stones', o.stones)
  c.sig('banner', o.banner)
  c.sig('sparks', sigBucket(o.sparks, 2))
  c.sig('backdrop', o.bg)
  return scenes[c.variant](c, o)
}
