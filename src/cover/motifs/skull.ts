import { celestial, clouds, sigBucket, skyBg } from '../kit.ts'
import type { Detail, DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, path, place, polygon, rect, stars, times, xform } from '../util.ts'

type Eye = 'round' | 'angular' | 'slanted'
type Acc = 'hat' | 'crown' | 'bandana' | 'none'
interface Opts { aspect: number; eye: Eye; cracks: number; acc: Acc; bones: number; flames: boolean; tombs: number }
type Scene = (c: DrawCtx, o: Opts) => string

const bone = (c: DrawCtx) => mix('#e9e2cf', c.p.accent, 0.1)
const ink = (c: DrawCtx) => darken(c.p.bg, 0.65)

function bonePair(x: number, y: number, len: number, rot: number, col: string): string {
  const one = (r: number) => xform(x, y, 1, r, line(`M${n(-len / 2)} 0H${n(len / 2)}`, col, 5, 'stroke-linecap="round"') +
    circle(-len / 2, -3, 4, col) + circle(-len / 2, 3, 4, col) + circle(len / 2, -3, 4, col) + circle(len / 2, 3, 4, col))
  return one(rot) + one(-rot)
}
function eyeShape(c: DrawCtx, kind: Eye, x: number, side: number): string {
  const dark = ink(c)
  if (kind === 'round') return circle(x, -30, 6.5, dark)
  if (kind === 'angular') return polygon([[x - 7, -36], [x + 7, -36], [x + 5 * side, -23], [x - 5 * side, -26]], dark)
  return polygon([[x - 8 * side, -34], [x + 8 * side, -26], [x + 1 * side, -22], [x - 7 * side, -26]], dark)
}
function accessory(c: DrawCtx, kind: Acc, aspect: number): string {
  const w = 26 * aspect
  if (kind === 'hat') {
    return path(`M${n(-w - 16)} -46Q${n(-w)} -62 0 -66Q${n(w)} -62 ${n(w + 16)} -46Q0 -52 ${n(-w - 16)} -46z`, ink(c)) + (c.detail >= 2 ? circle(0, -56, 4, '#eee') + line('M-3 -57l6 0M0 -60v6', ink(c), 1) : '')
  }
  if (kind === 'crown') return polygon([[-w * 0.8, -50], [-w * 0.8, -64], [-w * 0.4, -56], [0, -68], [w * 0.4, -56], [w * 0.8, -64], [w * 0.8, -50]], '#e0a431') + (c.detail >= 2 ? circle(0, -57, 2.4, c.p2.b) : '')
  if (kind === 'bandana') return path(`M${n(-w)} -44Q0 -56 ${n(w)} -44L${n(w)} -38Q0 -48 ${n(-w)} -38z`, c.p.accent) + (c.detail >= 2 ? polygon([[w, -42], [w + 12, -34], [w + 4, -32]], c.p.accent) : '')
  return ''
}

// 局部座標：下巴底在 y = 0，頭頂約 y = -58
function skullFront(c: DrawCtx, o: Opts, col = bone(c)): string {
  const a = o.aspect
  let s = ellipse(0, -30, 26 * a, 28, col) + rect(-14 * a, -14, 28 * a, 14, col, 'rx="4"')
  s += eyeShape(c, o.eye, -11 * a, 1) + eyeShape(c, o.eye, 11 * a, -1) + polygon([[0, -22], [-3.5, -14], [3.5, -14]], ink(c))
  if (c.detail >= 2) s += times(5, (i) => line(`M${n((-10 + i * 5) * a)} -12v12`, ink(c), 1))
  if (c.detail >= 3) {
    s += times(Math.min(o.cracks, 4), (i) => line(`M${n(-6 + i * 5)} -58l${n(c.r(-5, 5))} 8l${n(c.r(-5, 5))} 7l${n(c.r(-4, 4))} 6`, darken(col, 0.45), 1))
    s += circle(0, -44, 1.6, darken(col, 0.15), 'opacity=".5"')
  }
  return s + (c.detail >= 1 ? accessory(c, o.acc, a) : '')
}
function skullSide(c: DrawCtx, o: Opts): string {
  const col = bone(c)
  let s = circle(0, -32, 28 * o.aspect, col) + polygon([[8, -14], [34, -14], [32, -2], [10, 0], [0, -6]], col) + circle(8, -34, 8, ink(c)) + polygon([[22, -26], [32, -18], [22, -16]], ink(c))
  if (c.detail >= 2) s += times(4, (i) => line(`M${14 + i * 4.5} -8v8`, ink(c), 1)) + circle(-6, -36, 9, darken(col, 0.1), 'opacity=".5"')
  if (c.detail >= 3) s += times(Math.min(o.cracks, 4), (i) => line(`M${-10 + i * 6} -58l${n(c.r(-4, 4))} 9l${n(c.r(-4, 4))} 8`, darken(col, 0.45), 1))
  return s + (c.detail >= 1 ? accessory(c, o.acc, o.aspect) : '')
}
function flame(c: DrawCtx, x: number, y: number, w: number, h: number): string {
  const col = c.choice([c.p2.a, c.p.accent])
  return polygon([[x - w, y], [x - w * 0.6, y - h * 0.5], [x - w * 0.3, y - h * 0.3], [x, y - h], [x + w * 0.3, y - h * 0.35], [x + w * 0.65, y - h * 0.6], [x + w, y]], col, 'opacity=".9"') +
    (c.detail >= 2 ? polygon([[x - w * 0.5, y], [x, y - h * 0.6], [x + w * 0.5, y]], '#ffe9a0', 'opacity=".85"') : '')
}
const stones = (c: DrawCtx, count: number, y: number) =>
  times(Math.min(count, c.detail * 2 + 1), () => {
    const x = c.r(15, 300)
    const h = c.r(20, 40)
    const w = c.r(14, 22)
    return path(`M${n(x - w / 2)} ${y}V${n(y - h)}a${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(w)} 0V${y}z`, darken(c.p.mid, 0.3)) + (c.detail >= 3 ? line(`M${n(x)} ${n(y - h + 8)}v8M${n(x - 3)} ${n(y - h + 11)}h6`, darken(c.p.mid, 0.6), 1) : '')
  })
const extras = (c: DrawCtx, o: Opts) =>
  (o.flames && c.detail >= 1 ? times(3, (i) => flame(c, 100 + i * 60 + c.r(-10, 10), c.r(110, 130), c.r(14, 22), c.r(40, 70))) : '') +
  (c.detail >= 2 ? times(o.bones, () => xform(c.r(20, 300), c.r(165, 182), 1, c.r(-30, 30), line('M-12 0H12', bone(c), 3.5, 'stroke-linecap="round"'))) : '')
const dark = (c: DrawCtx) => skyBg(c, darken(c.p.bg, 0.4), mix(c.p.mid, c.p.bg, 0.5))
const smoke = (c: DrawCtx, y: number) => (c.detail >= 2 ? times(3, () => ellipse(c.r(0, 320), y + c.r(-10, 10), c.r(50, 100), c.r(4, 8), '#fff', 'opacity=".1"')) : '')

const scenes: Scene[] = [
  // 0 正面骷髏加交叉骨
  (c, o) => dark(c) + smoke(c, 150) + extras(c, o) + (c.detail >= 1 ? bonePair(160, 150, c.r(120, 160), c.r(18, 32), bone(c)) : '') + place(160 + c.r(-10, 10), 140, c.r(1.8, 2.4), skullFront(c, o)),
  // 1 側面骷髏
  (c, o) => dark(c) + (c.detail >= 2 ? stars(c.fine, 20, '#fff', 90) : '') + smoke(c, 160) + extras(c, o) + place(c.r(130, 170), 150, c.r(2.2, 2.8), skullSide(c, o), c.chance(0.5) ? 1 : -1),
  // 2 骷髏旗幟
  (c, o) => {
    const x = c.r(80, 120)
    const flag = path(`M${x} 20Q${n(x + 60)} 6 ${n(x + 110)} 22T${n(x + 200)} 20V${n(c.r(110, 130))}Q${n(x + 150)} ${n(c.r(120, 140))} ${n(x + 100)} ${n(c.r(112, 128))}T${x} 122z`, ink(c))
    return skyBg(c, c.p.bg, mix(c.p.mid, c.p.accent, 0.3)) + clouds(c, c.ri(1, 3), 20, 60, lighten(c.p.mid, 0.4), 0.4) + rect(x - 3, 10, 5, 175, darken(c.p.mid, 0.4)) + flag +
      place(x + 100, 108, c.r(1.1, 1.4), skullFront(c, { ...o, acc: 'none' })) + (c.detail >= 2 ? bonePair(x + 100, 100, 60, 25, bone(c)) : '') + rect(0, 168, 320, 22, darken(c.p.bg, 0.5))
  },
  // 3 骷髏堆
  (c, o) => dark(c) + rect(0, 150, 320, 40, darken(c.p.bg, 0.55)) +
    times(c.detail === 0 ? 3 : Math.min(c.detail * 3 + 2, 11), (i) => {
      const row = i < 5 ? 0 : i < 9 ? 1 : 2
      const idx = row === 0 ? i : row === 1 ? i - 5 : i - 9
      const perRow = [5, 4, 3][row]
      return place(160 + (idx - (perRow - 1) / 2) * 44 + c.r(-5, 5), 172 - row * 32, c.r(0.8, 1.05), skullFront({ ...c, detail: Math.min(c.detail, 2) as Detail }, { ...o, acc: 'none' }, i % 2 ? bone(c) : darken(bone(c), 0.08)))
    }) + (c.detail >= 3 ? bonePair(c.r(60, 260), 178, 50, 10, bone(c)) : ''),
  // 4 燃燒骷髏
  (c, o) => dark(c) + (c.detail >= 2 ? circle(160, 90, 70, c.p2.a, 'opacity=".14"') : '') + times(c.detail === 0 ? 1 : c.ri(4, 7), (i) => flame(c, 160 + (i - 3) * c.r(24, 34), c.r(70, 90), c.r(14, 26), c.r(55, 100))) +
    place(160, 148, c.r(1.8, 2.3), skullFront(c, o)) + (c.detail >= 3 ? times(c.ri(8, 16), () => circle(c.r(60, 260), c.r(10, 120), c.r(0.8, 1.8), c.p2.a)) : ''),
  // 5 骷髏與玫瑰
  (c, o) => {
    const rx = c.r(205, 250)
    const ry = c.r(125, 150)
    const rose = line(`M${n(rx)} ${n(ry)}Q${n(rx - 20)} 175 ${n(rx - 40)} 190`, '#2f6a3a', 3) + circle(rx, ry, 14, c.p2.b) + circle(rx, ry, 9, darken(c.p2.b, 0.2)) + circle(rx, ry, 4, darken(c.p2.b, 0.4)) +
      (c.detail >= 2 ? polygon([[rx - 16, 170], [rx - 34, 160], [rx - 24, 176]], '#2f6a3a') : '')
    return dark(c) + smoke(c, 160) + place(c.r(110, 140), 150, c.r(1.9, 2.4), skullFront(c, o)) + rose + (c.detail >= 3 ? circle(rx + 18, ry + 22, 2, c.p2.b) : '')
  },
  // 6 墓園
  (c, o) => skyBg(c, darken(c.p.bg, 0.4), mix(c.p.mid, c.p.bg, 0.4)) + celestial(c, 'moon', c.r(60, 260), c.r(30, 55), c.r(18, 28)) + (c.detail >= 2 ? stars(c.fine, 20, '#fff', 80) : '') +
    path(`M-10 190V150Q80 ${n(c.r(135, 145))} 170 150T330 ${n(c.r(142, 152))}V190z`, darken(c.p.bg, 0.55)) + stones(c, o.tombs, 160) +
    (c.detail >= 2 ? line(`M${n(c.r(10, 60))} 160V${n(c.r(70, 100))}l${n(c.r(10, 24))} -14M${n(c.r(10, 60))} ${n(c.r(110, 130))}l${n(c.r(-20, -8))} -12`, ink(c), 3) : '') +
    place(c.r(140, 220), 172, c.r(0.7, 0.9), skullFront(c, { ...o, acc: 'none' })) + smoke(c, 165),
  // 7 海盜骷髏帽
  (c, o) => skyBg(c, darken(c.p.bg, 0.3), mix(c.p.mid, c.p.bg, 0.4)) + smoke(c, 160) + extras(c, o) + (c.detail >= 1 ? bonePair(160, 160, c.r(110, 150), c.r(20, 30), bone(c)) : '') +
    place(160, 146, c.r(1.9, 2.3), skullFront(c, { ...o, acc: 'hat' }) + (c.detail >= 2 ? circle(11, -30, 8, ink(c)) + line('M11 -38L-14 -56', ink(c), 1.4) : '') + (c.detail >= 3 ? polygon([[-4, -18], [0, -10], [4, -18]], '#e0a431') : '')),
]

export const skull: MotifFn = (c) => {
  const o: Opts = {
    aspect: c.r(0.8, 1.2), eye: c.choice(['round', 'angular', 'slanted'] as Eye[]), cracks: c.ri(0, 4),
    acc: c.choice(['hat', 'crown', 'bandana', 'none'] as Acc[]), bones: c.ri(0, 4), flames: c.chance(0.5), tombs: c.ri(0, 6),
  }
  c.sig('scene', c.variant)
  c.sig('aspect', sigBucket(o.aspect, 0.1))
  c.sig('eye', o.eye)
  c.sig('cracks', o.cracks)
  c.sig('accessory', o.acc)
  c.sig('bones', o.bones)
  c.sig('flames', o.flames)
  c.sig('tombs', o.tombs)
  return scenes[c.variant](c, o)
}
