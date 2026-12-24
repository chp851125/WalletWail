import type { Rnd } from './backdrops.ts'
import { matrix, type Mat } from './shapes.ts'

export interface Item { id: string; m: Mat; hero: boolean; tone: number } // tone 奇數時主副色對調

type Put = (id: string, x: number, y: number, s: number, rot?: number, flip?: number, hero?: boolean) => void
interface Ctx { put: Put; r: (lo: number, hi: number) => number; hero: string; rest: string[]; all: string[]; ground: number; side: number }

export const LAYOUTS: Record<string, { zh: string; draw: (c: Ctx) => void }> = {
  solo: { zh: '主角置中', draw: ({ put, r, hero, rest, ground, side }) => {
    rest.forEach((id, i) => { const s = r(0.5, 0.68); const k = i % 2 ? -side : side; put(id, 160 + k * r(98, 122), ground - 50 * s + 4, s, r(-8, 8), -k) })
    put(hero, 160 + r(-8, 8), ground - 62, 1.3, 0, side, true)
  } },
  offset: { zh: '主角偏側', draw: ({ put, r, hero, rest, ground, side }) => {
    rest.forEach((id, i) => { const s = i ? 0.55 : 0.74; put(id, 160 + side * (52 + i * 56), (i % 2 ? 66 : ground - 50 * s), s, r(-12, 12), -1) })
    put(hero, 160 - side * 68, ground - 66, 1.45, r(-3, 3), side, true)
  } },
  crop: { zh: '超近特寫', draw: ({ put, r, hero, rest, side }) => {
    put(hero, 160 - side * r(28, 56), r(98, 112), r(2.3, 2.7), r(-10, 10), side, true)
    rest.forEach((id, i) => put(id, 160 + side * (112 - i * 14), i % 2 ? 40 : 136, 0.72, r(-12, 12), -side))
  } },
  tiny: { zh: '大片留白', draw: ({ put, r, hero, rest, ground, side }) => {
    put(hero, 160 + side * r(40, 80), ground - 24, 0.5, 0, -side, true)
    rest.forEach((id, i) => put(id, 160 - side * (70 + i * 34), i % 2 ? ground - 20 : 46, 0.36, r(-6, 6), side))
  } },
  pair: { zh: '兩相對峙', draw: ({ put, r, all, rest, ground }) => {
    put(all[0], 86, ground - 54, 1.14, r(-3, 3), 1, true)
    put(all[1 % all.length], 234, ground - 54, 1.14, r(-3, 3), -1)
    rest.slice(1).forEach((id, i) => put(id, 160, 44 + i * 40, 0.46, r(-10, 10)))
  } },
  row: { zh: '一字排開', draw: ({ put, r, all, ground }) => {
    const n = Math.max(4, all.length)
    for (let i = 0; i < n; i++) put(all[i % all.length], 160 + (i - (n - 1) / 2) * (284 / n), ground - 36 - (i % 2) * 6, 0.72, r(-5, 5), 1, i === 0)
  } },
  grid: { zh: '圖樣重複', draw: ({ put, r, all, rest }) => {
    const odd = Math.floor(r(0, 15))
    for (let i = 0; i < 15; i++) {
      const id = rest.length && i === odd ? rest[0] : rest.length > 1 && i % 4 === 1 ? rest[1] : all[0]
      put(id, 32 + (i % 5) * 64, 32 + Math.floor(i / 5) * 58, 0.46, i === odd ? 14 : 0, 1, i === odd)
    }
  } },
  ring: { zh: '環繞', draw: ({ put, r, hero, rest }) => {
    const ids = rest.length ? rest : [hero]
    const a0 = r(0, 6)
    for (let i = 0; i < 8; i++) { const a = a0 + (Math.PI * i) / 4; put(ids[i % ids.length], 160 + Math.cos(a) * 118, 90 + Math.sin(a) * 66, 0.36, r(-20, 20)) }
    put(hero, 160, 90, 1.02, 0, 1, true)
  } },
  fall: { zh: '從天而降', draw: ({ put, r, hero, rest, ground }) => {
    const ids = rest.length ? rest : [hero]
    for (let i = 0; i < 11; i++) put(ids[i % ids.length], 16 + i * 29, i % 2 ? r(14, 44) : r(56, 100), r(0.28, 0.46), r(-40, 40))
    put(hero, 160 + r(-30, 30), ground - 48, 1.04, 0, 1, true)
  } },
  stack: { zh: '疊羅漢', draw: ({ put, r, all, ground, side }) => {
    const n = Math.max(3, all.length)
    const s = (ground - 6) / (n * 96)
    for (let i = 0; i < n; i++) put(all[i % all.length], 160 + side * 20 + r(-9, 9), ground - 48 * s - i * s * 94, s, r(-9, 9), i % 2 ? -1 : 1, i === 0)
  } },
  above: { zh: '上下呼應', draw: ({ put, r, hero, rest, ground, side }) => {
    put(hero, 160 + side * r(10, 34), 56, 1.05, r(-6, 6), side, true)
    const n = Math.max(rest.length, 1)
    rest.forEach((id, i) => put(id, 160 + (i - (n - 1) / 2) * 90 - side * 30, ground - 26, 0.6, 0, -side))
  } },
  tilt: { zh: '斜角衝出', draw: ({ put, r, hero, rest, side }) => {
    rest.forEach((id, i) => put(id, 160 + side * (106 - i * 18), i % 2 ? 142 : 38, 0.62, side * r(8, 24), -side))
    put(hero, 160 - side * 34, 96, 1.6, -side * r(14, 24), side, true)
  } },
  front: { zh: '前景剪影', draw: ({ put, r, hero, rest, ground, side }) => {
    put(hero, 160 + side * 10, ground - 70, 1.3, 0, side, true)
    const ids = rest.length ? rest : [hero]
    ids.slice(0, 2).forEach((id, i) => put(id, i ? 292 : 26, 146, 1.12, r(-6, 6), i ? -1 : 1))
  } },
  trail: { zh: '遠近縱深', draw: ({ put, r, all, side }) => {
    const n = 5
    for (let i = 0; i < n; i++) { const s = 0.28 + i * 0.22; put(all[(n - 1 - i) % all.length], 160 + side * (118 - i * 48), 52 + i * 14, s, r(-4, 4), -side, i === n - 1) }
  } },
}

export function layoutItems(layout: string, props: string[], ground: number, rnd: Rnd): Item[] {
  const items: Item[] = []
  const r = (lo: number, hi: number) => lo + rnd() * (hi - lo)
  const side = rnd() < 0.5 ? 1 : -1
  const put: Put = (id, x, y, s, rot = 0, flip = 1, hero = false) =>
    items.push({ id, m: matrix(x, y, s, rot, flip), hero, tone: Math.max(0, props.indexOf(id)) })
  const draw = (Object.hasOwn(LAYOUTS, layout) ? LAYOUTS[layout] : LAYOUTS.solo).draw
  draw({ put, r, hero: props[0], rest: props.slice(1), all: props, ground, side })
  return items
}
