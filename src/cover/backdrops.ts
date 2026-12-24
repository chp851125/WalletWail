import { ellipseD, polyD, rectD, type Shape } from './shapes.ts'

export type Rnd = () => number
export interface Backdrop {
  zh: string
  ground: number // 物件腳底的 y
  draw: (r: Rnd) => Shape[]
}

// 角色 1–3：底色往中間色漸進；4：底色偏亮；5：底色偏暗；6：底色混強調色
const R = (role: string, x: number, y: number, w: number, h: number, q = 0): Shape => ({ role, d: rectD(x, y, w, h, q), w: 0 })
const O = (role: string, x: number, y: number, rx: number, ry = rx): Shape => ({ role, d: ellipseD(x, y, rx, ry), w: 0 })
const P = (role: string, ...v: number[]): Shape => ({ role, d: polyD(v), w: 0 })
const D = (role: string, d: string): Shape => ({ role, d, w: 0 })
const S = (role: string, w: number, d: string): Shape => ({ role, d, w })
const T = (n: number, f: (i: number) => Shape | Shape[]): Shape[] => Array.from({ length: n }, (_, i) => f(i)).flat()
const i = Math.round
const at = (r: Rnd, lo: number, hi: number) => i(lo + r() * (hi - lo))

const ridge = (r: Rnd, role: string, base: number, amp: number, steps: number) =>
  P(role, -10, 190, ...Array.from({ length: steps + 1 }, (_, k) =>
    [-10 + (340 * k) / steps, base - (k % 2 ? amp : amp * 0.2) * (0.6 + r() * 0.6)]).flat(), 330, 190)
const hill = (r: Rnd, role: string, y: number, amp: number) => {
  const [a, b, c] = [at(r, -amp, amp), at(r, -amp, amp), at(r, -amp, amp)]
  return D(role, `M-10 190L-10 ${y + a}Q80 ${y - amp + b} 160 ${y + c}Q250 ${y + amp - b} 330 ${y - a}L330 190Z`)
}
const waves = (role: string, y: number, amp: number, len: number, shift = 0) => {
  let d = `M-40 190L-40 ${y}`
  for (let x = -40 + shift; x < 330; x += len) d += `Q${x + len / 2} ${y - amp} ${x + len} ${y}`
  return D(role, `${d}L340 190Z`)
}
const starsOf = (r: Rnd, n: number, maxY = 130) => T(n, () => O('w', at(r, 4, 316), at(r, 4, maxY), 0.6 + r() * 1.3))
const cloud = (role: string, x: number, y: number, s: number) =>
  [O(role, x, y, 22 * s, 9 * s), O(role, x + 14 * s, y - 7 * s, 14 * s, 11 * s), O(role, x + 30 * s, y + 1 * s, 16 * s, 7 * s)]
const windows = (r: Rnd, x: number, y: number, w: number, h: number) =>
  T(Math.floor(w / 9) * Math.floor(h / 12), (k) => {
    const cols = Math.floor(w / 9)
    return r() < 0.4 ? R('c', x + 3 + (k % cols) * 9, y + 5 + Math.floor(k / cols) * 12, 4, 6) : []
  })
const rays = (role: string, cx: number, cy: number, n: number) =>
  T(n, (k) => {
    const a = (Math.PI * 2 * k) / n
    const b = a + Math.PI / n
    return P(role, cx, cy, cx + Math.cos(a) * 380, cy + Math.sin(a) * 380, cx + Math.cos(b) * 380, cy + Math.sin(b) * 380)
  })

export const BACKDROPS: Record<string, Backdrop> = {
  plain: { zh: '素底', ground: 150, draw: () => [] },
  floor: { zh: '地平線', ground: 152, draw: () => [R('2', 0, 128, 320, 52)] },
  sun: { zh: '大太陽', ground: 152, draw: (r) => [O('6', at(r, 110, 210), 84, 62), R('2', 0, 140, 320, 40)] },
  moon: { zh: '月夜', ground: 154, draw: (r) => {
    const x = at(r, 60, 260)
    return [...starsOf(r, 22), O('4', x, 48, 30), O('0', x + 13, 42, 26), hill(r, '5', 146, 8)]
  } },
  stars: { zh: '星空', ground: 140, draw: (r) => [O('1', at(r, 40, 280), at(r, 30, 110), 90, 44), O('2', at(r, 40, 280), at(r, 60, 150), 60, 24), ...starsOf(r, 46, 176)] },
  space: { zh: '行星弧面', ground: 146, draw: (r) => [...starsOf(r, 34), O('2', at(r, 40, 280), 30, 15), O('3', 160, 330, 240, 200), O('2', 160, 340, 240, 200)] },
  hills: { zh: '丘陵', ground: 152, draw: (r) => [...cloud('4', at(r, 20, 120), 34, 1), ...cloud('4', at(r, 180, 260), 52, 0.7), hill(r, '1', 104, 14), hill(r, '2', 126, 12), hill(r, '3', 148, 8)] },
  peaks: { zh: '群峰', ground: 156, draw: (r) => [ridge(r, '1', 112, 70, 6), ridge(r, '2', 134, 50, 8), ridge(r, '5', 162, 22, 10)] },
  sea: { zh: '海面', ground: 134, draw: (r) => [O('4', at(r, 70, 250), 96, 34), waves('1', 112, 5, 40), waves('2', 130, 7, 52, -20), waves('3', 152, 9, 64)] },
  under: { zh: '水下', ground: 156, draw: (r) => [P('1', 40, 0, 90, 0, 40, 180, -40, 180), P('1', 150, 0, 220, 0, 230, 180, 120, 180), P('1', 270, 0, 300, 0, 370, 180, 300, 180), hill(r, '5', 158, 7), ...T(5, (k) => S('2', 4, `M${20 + k * 70} 180Q${10 + k * 70} 150 ${24 + k * 70} ${at(r, 104, 146)}`)), ...T(9, () => O('4', at(r, 6, 314), at(r, 10, 140), at(r, 1, 4)))] },
  city: { zh: '夜市街', ground: 160, draw: (r) => [...T(9, (k) => { const h = at(r, 60, 130); return R('1', k * 38 - 8, 180 - h, 32, h) }), ...T(6, (k) => { const h = at(r, 40, 96); const x = k * 58 - 6; return [R('5', x, 180 - h, 42, h), ...windows(r, x, 180 - h, 42, h - 24)] }), R('3', 0, 166, 320, 14)] },
  town: { zh: '小鎮', ground: 158, draw: (r) => [...T(7, (k) => { const h = at(r, 34, 60); const x = k * 48 - 8; return [R(k % 2 ? '2' : '1', x, 156 - h, 44, h), P('3', x - 4, 156 - h, x + 22, 134 - h, x + 48, 156 - h), R('4', x + 10, 166 - h, 9, 11), R('4', x + 26, 166 - h, 9, 11)] }), R('5', 0, 154, 320, 26)] },
  forest: { zh: '樹林', ground: 158, draw: (r) => [...T(9, (k) => R('1', k * 38 + at(r, -8, 8), 0, at(r, 6, 13), 170)), ...T(5, (k) => R('2', k * 72 + at(r, -8, 14), 0, at(r, 13, 22), 180)), hill(r, '5', 154, 6)] },
  pines: { zh: '針葉林', ground: 158, draw: (r) => [...T(11, (k) => { const h = at(r, 50, 94); const x = k * 31; return P(k % 2 ? '1' : '2', x - 20, 158, x, 158 - h, x + 20, 158) }), R('5', 0, 152, 320, 28)] },
  field: { zh: '田畦', ground: 150, draw: () => [R('2', 0, 96, 320, 84), ...T(9, (k) => P('3', 160 + (k - 4) * 12 - 2, 96, 160 + (k - 4) * 12 + 2, 96, 160 + (k - 4) * 74 + 16, 180, 160 + (k - 4) * 74 - 16, 180)), R('1', 0, 92, 320, 5)] },
  room: { zh: '房間', ground: 156, draw: (r) => { const x = at(r, 22, 220); return [R('2', 0, 128, 320, 52), R('5', 0, 124, 320, 5), R('5', x - 4, 18, 72, 62), R('4', x, 22, 64, 54), R('5', x + 30, 22, 4, 54)] } },
  office: { zh: '辦公室', ground: 156, draw: () => [R('2', 0, 132, 320, 48), ...T(4, (k) => [R('4', 14 + k * 78, 8, 58, 5), R('1', 6 + k * 78, 62, 72, 72, 3)]), R('5', 0, 130, 320, 3)] },
  stage: { zh: '舞台', ground: 146, draw: () => [P('2', 160, -30, 250, 180, 70, 180), O('6', 160, 150, 92, 16), D('3', 'M0 0L66 0Q56 90 22 180L0 180Z'), D('3', 'M320 0L254 0Q264 90 298 180L320 180Z'), D('5', 'M0 0L320 0L320 16Q290 34 260 16Q230 34 200 16Q160 34 120 16Q90 34 60 16Q30 34 0 16Z')] },
  table: { zh: '桌面', ground: 142, draw: () => [R('3', 0, 116, 320, 64), R('5', 0, 116, 320, 5), O('2', 160, 146, 120, 20)] },
  road: { zh: '公路', ground: 154, draw: (r) => [hill(r, '1', 90, 12), R('2', 0, 98, 320, 82), P('5', 146, 98, 174, 98, 290, 180, 30, 180), P('w', 158, 104, 162, 104, 164, 118, 156, 118), P('w', 155, 126, 165, 126, 168, 144, 152, 144), P('w', 151, 154, 169, 154, 173, 180, 147, 180)] },
  rays: { zh: '放射', ground: 150, draw: () => rays('1', 160, 96, 14) },
  burst: { zh: '爆炸', ground: 150, draw: (r) => [...rays('2', at(r, 120, 200), 90, 22), P('4', ...Array.from({ length: 28 }, (_, k) => { const a = (Math.PI * k) / 14; const q = k % 2 ? 62 : 100; return [160 + Math.cos(a) * q * 1.35, 90 + Math.sin(a) * q * 0.85] }).flat())] },
  rings: { zh: '同心圓', ground: 150, draw: (r) => { const x = at(r, 100, 220); return [O('1', x, 90, 150), O('2', x, 90, 108), O('1', x, 90, 72), O('4', x, 90, 40)] } },
  stripes: { zh: '斜紋', ground: 150, draw: () => T(9, (k) => P('1', k * 50 - 90, 0, k * 50 - 65, 0, k * 50 + 35, 180, k * 50 + 10, 180)) },
  bars: { zh: '直條', ground: 150, draw: () => T(6, (k) => R(k % 2 ? '1' : '2', k * 56 - 6, 0, 30, 180)) },
  check: { zh: '棋盤格', ground: 150, draw: () => T(20, (k) => R('1', (k % 4) * 80 + (Math.floor(k / 4) % 2) * 40, Math.floor(k / 4) * 40, 40, 40)) },
  tiles: { zh: '磁磚牆', ground: 154, draw: () => [...T(8, (k) => S('1', 2, `M${k * 42 + 10} 0L${k * 42 + 10} 128`)), ...T(4, (k) => S('1', 2, `M0 ${k * 34 + 12}L320 ${k * 34 + 12}`)), R('2', 0, 130, 320, 50)] },
  dots: { zh: '圓點', ground: 150, draw: () => T(40, (k) => O('1', (k % 8) * 42 + (Math.floor(k / 8) % 2) * 21 + 4, Math.floor(k / 8) * 40 + 10, 8)) },
  rain: { zh: '下雨', ground: 156, draw: (r) => [R('2', 0, 144, 320, 36), ...T(5, () => O('1', at(r, 10, 310), at(r, 152, 174), at(r, 14, 30), 3)), ...T(40, () => { const x = at(r, 0, 330); const y = at(r, -10, 140); return S('4', 1.4, `M${x} ${y}L${x - 5} ${y + 17}`) })] },
  snow: { zh: '下雪', ground: 154, draw: (r) => [ridge(r, '1', 124, 40, 5), hill(r, 'w', 150, 8), ...T(38, () => O('w', at(r, 0, 320), at(r, 0, 140), 1 + r() * 2))] },
  wall: { zh: '磚牆', ground: 156, draw: () => [...T(5, (k) => S('1', 3, `M0 ${k * 26 + 14}L320 ${k * 26 + 14}`)), ...T(30, (k) => { const row = Math.floor(k / 6); const x = (k % 6) * 60 + (row % 2) * 30; return S('1', 3, `M${x} ${row * 26 + 14}L${x} ${row * 26 - 12}`) }), R('5', 0, 144, 320, 36)] },
  tunnel: { zh: '隧道', ground: 152, draw: () => [R('1', 0, 0, 320, 180), R('2', 34, 19, 252, 142), R('1', 68, 38, 184, 104), R('2', 100, 56, 120, 68), R('5', 126, 71, 68, 38), P('5', 126, 109, 194, 109, 320, 180, 0, 180)] },
  cave: { zh: '洞穴', ground: 154, draw: (r) => [P('5', 0, 0, 320, 0, ...Array.from({ length: 11 }, (_, k) => [320 - k * 32, k % 2 ? at(r, 34, 74) : at(r, 8, 22)]).flat()), P('5', 0, 180, 0, 90, 40, 146, 280, 150, 320, 80, 320, 180), O('6', 160, 120, 66, 40)] },
  fire: { zh: '火海', ground: 154, draw: (r) => [O('6', 160, 190, 220, 92), ...T(9, (k) => { const h = at(r, 40, 100); const x = k * 38 - 4; return D(k % 2 ? '3' : 'a', `M${x - 24} 190Q${x - 22} ${190 - h * 0.6} ${x} ${180 - h}Q${x + 4} ${190 - h * 0.6} ${x + 26} 190Z`) })] },
  shelf: { zh: '層架', ground: 152, draw: (r) => [...T(2, (row) => [R('5', 0, 48 + row * 54, 320, 6), ...T(15, (k) => { const h = at(r, 20, 40); return R(['1', '2', '3', '6'][at(r, 0, 3)], k * 22 + 2, 48 + row * 54 - h, at(r, 10, 18), h) })]), R('2', 0, 140, 320, 40)] },
  split: { zh: '對半', ground: 150, draw: () => [P('3', 190, 0, 320, 0, 320, 180, 130, 180)] },
  confetti: { zh: '紙花', ground: 150, draw: (r) => T(44, (k) => { const [x, y] = [at(r, 0, 320), at(r, 0, 176)]; return k % 3 ? P(['a', 'b', 'c', 'w'][k % 4], x, y, x + 6, y + 2, x + 4, y + 8, x - 2, y + 6) : O(['b', 'c', 'w'][k % 3], x, y, 2.4) }) },
  grid: { zh: '方格紙', ground: 150, draw: () => [...T(16, (k) => S('1', 1, `M${k * 21 + 2} 0L${k * 21 + 2} 180`)), ...T(9, (k) => S('1', 1, `M0 ${k * 21 + 6}L320 ${k * 21 + 6}`))] },
  desert: { zh: '沙漠', ground: 150, draw: (r) => [O('4', at(r, 60, 260), 46, 22), D('1', 'M-10 190L-10 120Q70 80 150 124Q240 90 330 112L330 190Z'), D('2', 'M-10 190L-10 150Q90 110 190 148Q260 126 330 142L330 190Z'), D('3', 'M-10 190L-10 172Q120 148 330 168L330 190Z')] },
  curtain: { zh: '垂簾', ground: 154, draw: () => [...T(10, (k) => D(k % 2 ? '1' : '2', `M${k * 34 - 6} 0L${k * 34 + 28} 0Q${k * 34 + 36} 80 ${k * 34 + 24} 150L${k * 34 - 2} 150Q${k * 34 + 4} 80 ${k * 34 - 6} 0Z`)), R('5', 0, 146, 320, 34)] },
  clouds: { zh: '雲海', ground: 140, draw: (r) => [...cloud('1', at(r, 0, 60), 40, 1.4), ...cloud('1', at(r, 180, 250), 62, 1.2), ...T(9, (k) => O('4', k * 42 - 8, 168, 34, at(r, 18, 34))), R('4', 0, 168, 320, 14)] },
}
