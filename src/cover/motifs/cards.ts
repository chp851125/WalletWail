import { sigBucket, skyBg } from '../kit.ts'
import { glowDisc, starP } from '../props.ts'
import type { DrawCtx, MotifFn } from '../types.ts'
import { circle, darken, ellipse, lighten, line, mix, n, polygon, rect, times, xform } from '../util.ts'
import { back, backDefs, chip, chipStack, face, feltBg, suit, type CardOpts, type Felt } from './cardParts.ts'

type Scene = (c: DrawCtx, o: CardOpts) => string

const kindAt = (o: CardOpts, i: number) => (o.mixed ? (o.first + i) % 4 : o.first)
const felt = (c: DrawCtx, o: CardOpts) =>
  skyBg(c, mix(c.p.mid, c.p.bg, 0.35), darken(c.p.bg, 0.35)) + backDefs(c) + feltBg(c, o.felt) + (o.halo && c.detail >= 2 ? glowDisc(c.r(120, 200), c.r(70, 100), c.r(40, 70), c.p2.a) : '')
const shown = (c: DrawCtx, o: CardOpts) => Math.min(o.count, c.detail === 0 ? 3 : c.detail * 2 + 2)
const sparks = (c: DrawCtx, count: number) =>
  c.detail >= 3 ? times(count, () => suit(c.ri(0, 3), c.r(10, 310), c.r(10, 70), c.r(2.5, 4.5), lighten(c.p.accent, 0.4))) : ''
const at = (w: number, inner: string) => `<g transform="translate(${n(-w / 2)} ${n(-w * 0.72)})">${inner}</g>`

const scenes: Scene[] = [
  // 0 扇形手牌
  (c, o) => {
    const k = shown(c, o)
    const cx = c.r(140, 180)
    const hand = times(k, (i) => {
      const a = k === 1 ? 0 : -o.fan / 2 + (o.fan * i) / (k - 1)
      return xform(cx, 190, 1, a, `<g transform="translate(${n(-o.cw / 2)} ${n(-o.radius)})">${face(c, o.cw, kindAt(o, i))}</g>`)
    })
    return felt(c, o) + hand + (c.detail >= 2 ? chipStack(c, c.r(30, 60), 160, 11, c.ri(2, 5), c.p.accent) : '')
  },
  // 1 牌堆與籌碼
  (c, o) => {
    const deck = times(Math.min(o.count + 1, c.detail + 3), (i) => xform(c.r(90, 130) + i * 0.4, 130 - i * 3, 1, c.r(-4, 4), at(o.cw, back(c, o.cw))))
    const stacks = times(Math.min(o.stacks, c.detail + 1), (i) => chipStack(c, 190 + i * c.r(28, 36), 150 - (i % 2) * 6, c.r(10, 14), c.ri(2, 7), i % 2 ? c.p2.a : c.p.accent))
    return felt(c, o) + deck + (c.detail >= 1 ? xform(c.r(150, 190), 100, 1, c.r(10, 30), at(o.cw * 0.9, face(c, o.cw * 0.9, o.first))) : '') + stacks
  },
  // 2 單張大牌飛出
  (c, o) => {
    const w = c.r(70, 100)
    const trail = c.detail >= 2 ? times(c.ri(3, 6), (i) => line(`M${n(40 + i * 12)} ${n(150 - i * 14)}l${n(c.r(40, 90))} ${n(-c.r(10, 24))}`, lighten(c.p.accent, 0.5), 1.4, 'opacity=".45" stroke-linecap="round"')) : ''
    return felt(c, o) + trail + xform(c.r(150, 190), c.r(80, 100), 1, c.r(-28, 28), at(w, face(c, w, o.first))) + sparks(c, o.count)
  },
  // 3 撲克桌俯視
  (c, o) => {
    const table = ellipse(160, 100, c.r(130, 150), c.r(60, 75), mix(c.p.mid, c.p.bg, 0.25), `stroke="${lighten(c.p.accent, 0.4)}" stroke-width="3"`)
    const board = times(Math.min(5, c.detail + 2), (i) => xform(100 + i * 30, 96, 1, c.r(-3, 3), '<g transform="translate(-10 -14)">' + face(c, 20, kindAt(o, i)) + '</g>'))
    const seats = times(Math.min(o.stacks + 1, c.detail + 2), (i) => chipStack(c, 60 + i * 50 + c.r(-6, 6), i % 2 ? 148 : 52, 8, c.ri(2, 4), i % 2 ? c.p2.b : c.p.accent))
    return skyBg(c, c.p.bg, darken(c.p.bg, 0.4)) + table + (c.detail >= 2 ? ellipse(160, 100, 100, 44, 'none', 'stroke="#fff" stroke-width=".8" opacity=".3"') : '') + board + seats
  },
  // 4 牌塔
  (c, o) => {
    const rows = Math.max(2, Math.min(o.count > 6 && c.detail === 4 ? 4 : 3, c.detail + 1))
    const cw = c.r(26, 34)
    const ch = cw * 1.45
    let s = ''
    for (let r = 0; r < rows; r++) {
      const y = 170 - r * ch * 0.92
      const cols = rows - r
      for (let i = 0; i < cols; i++) {
        const x = 160 - (cols * cw * 0.7) / 2 + i * cw * 0.7 + cw * 0.35
        const g = `<g transform="translate(${n(-cw / 2)} ${n(-ch)})">`
        s += xform(x, y, 1, -16, g + face(c, cw, kindAt(o, i + r)) + '</g>') + xform(x + cw * 0.5, y, 1, 16, g + back(c, cw) + '</g>')
      }
    }
    return felt(c, o) + s + (c.detail >= 2 ? starP(160, c.r(14, 30), 8, c.p2.a) : '')
  },
  // 5 散落飛牌
  (c, o) => felt(c, o) + times(Math.min(o.count, c.detail * 2 + 3), (i) => {
    const w = c.r(28, 52)
    return xform(c.r(30, 290), c.r(40, 140), 1, c.r(-70, 70), at(w, i % 3 === 2 ? back(c, w) : face(c, w, kindAt(o, i))))
  }) + sparks(c, 8),
  // 6 同花順一排
  (c, o) => {
    const k = Math.min(5, Math.max(3, shown(c, o)))
    const cw = Math.min(o.cw, 270 / k - 6)
    const gap = (300 - k * cw) / Math.max(1, k - 1)
    return felt(c, o) + times(k, (i) => xform(10 + i * (cw + gap) + cw / 2, 100 - (c.detail >= 2 ? Math.sin(i) * 6 : 0), 1, c.r(-5, 5), at(cw, face(c, cw, o.first)))) +
      (c.detail >= 1 ? line(`M10 ${n(100 + cw * 0.9)}H310`, c.p.accent, 1.4, 'opacity=".5"') : '') + sparks(c, 6)
  },
  // 7 牌背圖樣特寫
  (c, o) => {
    const bw = c.r(120, 150)
    const bh = bw * 1.2
    const r = c.ri(3, 5)
    const cell = (bw - 16) / r
    const pattern = c.detail >= 1
      ? times(r * r, (i) => {
        const x = 8 + cell * (i % r + 0.5)
        const y = 8 + ((bh - 16) / r) * (Math.floor(i / r) + 0.5)
        return polygon([[x, y - cell / 2.4], [x + cell / 2.4, y], [x, y + cell / 2.4], [x - cell / 2.4, y]], i % 2 ? c.p.mid : c.p2.a)
      })
      : circle(bw / 2, bh / 2, bw * 0.3, c.p.mid)
    return felt(c, o) + xform(160, 92, 1, c.r(-8, 8), `<g transform="translate(${n(-bw / 2)} ${n(-bh / 2)})">${rect(0, 0, bw, bh, c.p.bg, `rx="8" stroke="${lighten(c.p.accent, 0.6)}" stroke-width="4"`)}${pattern}${c.detail >= 3 ? circle(bw / 2, bh / 2, 12, c.p.accent) : ''}</g>`) +
      (c.detail >= 2 ? chip(c, c.r(30, 60), 150, 12, c.p2.b) : '')
  },
]

export const cards: MotifFn = (c) => {
  const o: CardOpts = {
    count: c.ri(3, 9), mixed: c.chance(0.5), first: c.ri(0, 3), fan: c.r(40, 90), radius: c.r(70, 110),
    stacks: c.ri(1, 4), cw: c.r(44, 70), felt: c.choice(['check', 'rings', 'diamond'] as Felt[]), halo: c.chance(0.5),
  }
  c.sig('scene', c.variant)
  c.sig('count', o.count)
  c.sig('suits', o.mixed ? 'mixed' : 'mono')
  c.sig('first', o.first)
  c.sig('fan', sigBucket(o.fan, 15))
  c.sig('radius', sigBucket(o.radius, 10))
  c.sig('stacks', o.stacks)
  c.sig('felt', o.felt)
  c.sig('halo', o.halo)
  c.sig('size', sigBucket(o.cw, 8))
  return scenes[c.variant](c, o)
}
