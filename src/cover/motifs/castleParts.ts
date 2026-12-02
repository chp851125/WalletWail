import type { DrawCtx } from '../types.ts'
import { circle, darken, lighten, line, path, place, polygon, rect, times } from '../util.ts'

export type RoofKind = 'cone' | 'onion' | 'flat'

export interface CastleOpts {
  towers: number
  keepW: number
  keepH: number
  roof: RoofKind
  lit: number
  flags: number
  dir: 1 | -1
  ruin?: boolean
  snow?: boolean
}

function roofShape(kind: RoofKind, x: number, top: number, w: number, fill: string): string {
  if (kind === 'cone') return polygon([[x - w / 2 - 3, top], [x, top - w * 1.4], [x + w / 2 + 3, top]], fill)
  if (kind === 'onion') {
    const h = w * 1.5
    return path(`M${x - w / 2 - 2} ${top}Q${x - w * 0.85} ${top - h * 0.45} ${x} ${top - h}Q${x + w * 0.85} ${top - h * 0.45} ${x + w / 2 + 2} ${top}z`, fill)
  }
  return rect(x - w / 2 - 2, top - 4, w + 4, 4, fill) +
    times(3, (i) => rect(x - w / 2 - 2 + i * (w / 2 + 1), top - 8, w / 3, 4, fill))
}

// 局部座標：地面在 y = 0、向上為負；以 place 縮放放置
export function castleLocal(c: DrawCtx, o: CastleOpts): string {
  const { p, p2, detail: d } = c
  const stone = lighten(p.mid, 0.22)
  const roofCol = darken(p.accent, 0.3)
  const count = d === 0 ? Math.min(o.towers, 2) : d === 1 ? Math.min(o.towers, 4) : o.towers
  let s = rect(-o.keepW / 2, -o.keepH, o.keepW, o.keepH, stone)
  const tops: [number, number][] = []
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1)
    const w = c.r(13, 21)
    const x = -o.keepW / 2 - 6 + t * (o.keepW + 12)
    const h = o.keepH * c.r(o.ruin ? 0.5 : 0.95, o.ruin ? 1.1 : 1.6)
    s += rect(x - w / 2, -h, w, h, i % 2 ? darken(stone, 0.08) : stone)
    if (o.ruin) {
      s += polygon([[x - w / 2, -h], [x - w / 6, -h - 7], [x + w / 8, -h + 2], [x + w / 2, -h - 4], [x + w / 2, -h]], stone)
    } else if (d >= 1) {
      s += roofShape(o.roof, x, -h, w, i % 2 ? p2.b : roofCol)
      if (o.snow && d >= 2) s += rect(x - w / 2 - 2, -h - 3, w + 4, 3, '#eef4fa')
    }
    if (d >= 2) s += rect(x - 2.5, -h + 9, 5, 9, c.chance(o.lit) ? p.accent : darken(p.bg, 0.5))
    if (d >= 4) s += rect(x - 2.5, -h + 28, 5, 9, c.chance(o.lit) ? p2.a : darken(p.bg, 0.5))
    tops.push([x, -h - (o.roof === 'flat' ? 8 : o.roof === 'cone' ? 21 : 24)])
  }
  if (d >= 1) s += times(Math.floor(o.keepW / (d >= 2 ? 11 : 22)), (i) => rect(-o.keepW / 2 + i * (d >= 2 ? 11 : 22) + 1, -o.keepH - 6, d >= 2 ? 6 : 12, 6, stone))
  if (d >= 3) {
    s += tops.slice(0, o.flags).map(([x, y], i) =>
      line(`M${x} ${y}v-14`, '#222', 1) +
      polygon([[x, y - 14], [x + 11 * o.dir, y - 10.5], [x, y - 7]], i % 2 ? p2.a : p.accent)).join('')
    s += times(Math.max(1, Math.round(o.keepW / 24)), (i) =>
      rect(-o.keepW / 2 + 8 + i * 22, -o.keepH * 0.7, 6, 9, c.chance(o.lit) ? p.accent : darken(p.bg, 0.5)))
  }
  s += path('M-9 0v-14a9 11 0 0 1 18 0v14z', darken(p.bg, 0.5))
  if (d >= 4) {
    s += times(10, () => rect(c.r(-o.keepW / 2, o.keepW / 2 - 7), c.r(-o.keepH + 6, -6), 7, 3, lighten(stone, 0.2), 'opacity=".55"'))
    s += circle(0, -o.keepH * 0.45, 6, p2.c, 'opacity=".7"')
  }
  return s
}

export const castleAt = (c: DrawCtx, x: number, ground: number, scale: number, o: CastleOpts, flip = 1) =>
  place(x, ground, scale, castleLocal(c, o), flip)
