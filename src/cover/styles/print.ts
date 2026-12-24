// 印刷與紙材類畫風
import { propShapes } from '../art/index.ts'
import { backPaint, bareEmit, fillEmit, IDENTITY, itemPaint, itemSvg, scaleOf, shapesSvg, silhouette, wobble, wrap, type Emit } from '../draw.ts'
import type { StyleFn } from '../types.ts'
import { circle, darken, gradient, hueShift, lighten, line, luminance, mix, n, path, rect, saturate, times } from '../util.ts'

const pattern = (id: string, size: number, inner: string, rot = 0) =>
  `<defs><pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})">${inner}</pattern></defs>`

export const flat: StyleFn = (s) => {
  const shade = s.items.map((it) => silhouette(it, s.ink, 'opacity=".16"', 5, 4)).join('')
  return rect(0, 0, 320, 180, s.p.bg) + shapesSvg(s.back, backPaint(s)) + shade +
    s.items.map((it) => itemSvg(it, itemPaint(s, it))).join('')
}

export const ink: StyleFn = (s) => {
  const id = `${s.uid}-dot`
  const outline = (scale: number): Emit => ({ d, w }, color) => w > 0
    ? `<path d="${d}" fill="none" stroke="${s.ink}" stroke-width="${n(w + 4 / scale)}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${n(w)}"/>`
    : `<path d="${d}" fill="${color}" stroke="${s.ink}" stroke-width="${n(2.4 / scale)}"/>`
  return pattern(id, 7, circle(3.5, 3.5, 2, s.ink), 30) + rect(0, 0, 320, 180, s.p.bg) + shapesSvg(s.back, backPaint(s), outline(1.4)) +
    path(s.rnd() < 0.5 ? 'M0 0L130 0L0 130Z' : 'M320 180L180 180L320 40Z', `url(#${id})`, 'opacity=".3"') +
    s.items.map((it) => silhouette(it, s.paper, `stroke-width="0"`, 0, 0) + itemSvg(it, itemPaint(s, it), outline(scaleOf(it)))).join('') +
    rect(4, 4, 312, 172, 'none', `stroke="${s.paper}" stroke-width="8"`) + rect(8, 8, 304, 164, 'none', `stroke="${s.ink}" stroke-width="2.5"`)
}

export const line_: StyleFn = (s) => {
  const base = luminance(s.p.bg) > 0.3 ? darken(saturate(s.p.accent, 1.1), 0.72) : s.p.bg
  const pen = (color: string, scale: number, fill: string): Emit => ({ d, w }) =>
    `<path d="${d}" fill="${w > 0 ? 'none' : fill}" stroke="${color}" stroke-width="${n(1.5 / scale)}"/>`
  const faint = mix(base, s.paper, 0.28)
  const mark = (x: number, y: number) => line(`M${x - 5} ${y}L${x + 5} ${y}M${x} ${y - 5}L${x} ${y + 5}`, s.paper, 1)
  return rect(0, 0, 320, 180, base) +
    line(times(21, (i) => `M${i * 16} 0V180`) + times(12, (i) => `M0 ${i * 16}H320`), faint, 0.5, 'opacity=".45"') +
    `<g opacity=".55">${shapesSvg(s.back, () => '', pen(mix(base, s.paper, 0.45), 1.6, 'none'))}</g>` +
    s.items.map((it) => itemSvg(it, () => '', pen(it.hero ? s.paper : lighten(s.p.accent, 0.25), scaleOf(it), base)) +
      (it.hero && s.detail > 0 ? circle(it.m[4], it.m[5], 62 * scaleOf(it), 'none', `stroke="${s.p.accent}" stroke-width="1" stroke-dasharray="5 4"`) : '')).join('') +
    mark(14, 14) + mark(306, 14) + mark(14, 166) + mark(306, 166)
}

export const cut: StyleFn = (s) => {
  const paint = backPaint(s)
  const layers = s.back.map((x) => {
    const shadow = x.w > 0 ? '' : wrap([1, 0, 0, 1, 1.5, -2.5], bareEmit(x, ''), 'fill="#000" opacity=".2"')
    return shadow + fillEmit(x, paint(x.role))
  }).join('')
  return rect(0, 0, 320, 180, s.p.bg) + layers + s.items.map((it) =>
    silhouette(it, '#000', 'opacity=".26"', 3.5, 5) + silhouette(it, s.paper, `stroke-width="${n(3 / scaleOf(it))}"`).replaceAll(' stroke="none"', '') +
    itemSvg(it, itemPaint(s, it))).join('') + rect(0, 0, 320, 180, 'none', `stroke="${s.paper}" stroke-width="10"`)
}

export const riso: StyleFn = (s) => {
  const id = `${s.uid}-tone`
  const one = luminance(s.p.accent) > 0.6 ? saturate(darken(s.p.accent, 0.25), 1.3) : s.p.accent
  const two = saturate(luminance(s.p.mid) > 0.35 ? darken(s.p.mid, 0.45) : s.p.mid, 1.3)
  const blend = 'style="mix-blend-mode:multiply"'
  const paper = '#f5efe0'
  const tone: Record<string, number> = { 0: 0, 1: 0.12, 2: 0.3, 3: 0.5, 4: 0.08, 5: 0.62, 6: 0.4, a: 0.85, b: 0.6, c: 0.3, w: 0, k: 0.8 }
  const plate = (keep: string): Emit => ({ role, d, w }) => {
    const color = keep.includes(role) ? undefined : paper
    return w > 0 ? `<path d="${d}" fill="none" stroke-width="${n(w)}"${color ? ` stroke="${color}"` : ''}/>` : `<path d="${d}" stroke="none"${color ? ` fill="${color}"` : ''}/>`
  }
  const layer = (ids: string, color: string, dx: number, dy: number) =>
    s.items.map((it) => { const odd = it.tone % 2; const m = [...it.m] as typeof it.m; m[4] += dx; m[5] += dy
      const keep = odd ? (ids === 'aldck' ? 'bck' : 'aldk') : ids
      return wrap(m, shapesSvg(propShapes(it.id), () => '', plate(keep)), `fill="${color}" stroke="${color}"`) }).join('')
  return pattern(id, 5, circle(2.5, 2.5, 1.3, two), 20) + rect(0, 0, 320, 180, paper) +
    `<g fill="${two}" stroke="${two}">${s.back.map((x) => tone[x.role] ? bareEmit(x, '').replace('/>', ` opacity="${tone[x.role]}"/>`) : '').join('')}</g>` +
    rect(0, 0, 320, 180, `url(#${id})`, 'opacity=".22"') +
    s.items.map((it) => silhouette(it, paper)).join('') +
    `<g ${blend}>${layer('aldck', one, 0, 0)}</g><g ${blend}>${layer('bdk', two, 2.6, -1.8)}</g>` +
    rect(3, 3, 314, 174, 'none', `stroke="${paper}" stroke-width="7"`)
}

export const wood: StyleFn = (s) => {
  const id = `${s.uid}-cut`
  const dark = darken(s.ink, 0.25)
  const cream = '#f0e6cf'
  const spot = luminance(s.p.accent) > 0.55 ? saturate(darken(s.p.accent, 0.2), 1.2) : s.p.accent
  const bgTone: Record<string, string> = { 0: dark, 1: `url(#${id})`, 2: `url(#${id}2)`, 3: cream, 4: cream, 5: dark, 6: spot, a: spot, b: cream, c: cream, w: cream, k: dark }
  const tone: Record<string, string> = { 0: dark, a: spot, b: cream, c: cream, d: dark, l: cream, w: cream, k: dark }
  const alt: Record<string, string> = { ...tone, a: cream, b: spot, l: spot }
  const emit = (scale: number): Emit => ({ d, w }, c) => w > 0 ? fillEmit({ role: '', d, w }, c)
    : `<path d="${d}" fill="${c}" stroke="${dark}" stroke-width="${n(2 / scale)}"/>`
  return pattern(id, 6, rect(0, 0, 6, 6, dark) + rect(0, 0, 6, 1.6, cream), 8) + pattern(`${id}2`, 5, rect(0, 0, 5, 5, dark) + rect(0, 0, 5, 2.7, cream), -14) +
    rect(0, 0, 320, 180, dark) + shapesSvg(s.back, (r) => bgTone[r] ?? dark) +
    s.items.map((it) => silhouette(it, cream, `stroke-width="${n(9 / scaleOf(it))}"`).replaceAll(' stroke="none"', '') +
      itemSvg(it, (r) => (it.tone % 2 ? alt : tone)[r] ?? spot, emit(scaleOf(it)))).join('') +
    line(times(26, () => { const x = s.rnd() * 310; const y = s.rnd() * 176; return `M${n(x)} ${n(y)}l${n(5 + s.rnd() * 12)} ${n(s.rnd() * 3 - 1.5)}` }), cream, 1, 'opacity=".5"') +
    rect(0, 0, 320, 180, 'none', `stroke="${cream}" stroke-width="12"`)
}

export const ukiyo: StyleFn = (s) => {
  const paper = '#efe3c6'
  const soft = (c: string) => mix(saturate(c, 0.75), paper, 0.22)
  const back = backPaint(s)
  const dark = '#262433'
  const emit = (scale: number, width: number): Emit => ({ d, w }, c) => w > 0
    ? `<path d="${d}" fill="none" stroke="${dark}" stroke-width="${n(w + width * 1.6 / scale)}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}"/>`
    : `<path d="${d}" fill="${c}" stroke="${dark}" stroke-width="${n(width / scale)}"/>`
  const id = `${s.uid}-seigaiha`
  const arc = (x: number, y: number) => [9, 6, 3].map((r) => circle(x, y, r, paper, `stroke="${soft(s.p.mid)}" stroke-width="1"`)).join('')
  return `<defs><pattern id="${id}" width="18" height="9" patternUnits="userSpaceOnUse">${arc(0, 4.5) + arc(18, 4.5) + arc(9, 9) + arc(0, 13.5) + arc(18, 13.5)}</pattern></defs>` +
    gradient(`${s.uid}-boka`, soft(s.p.bg), paper, true) + rect(0, 0, 320, 180, paper) + rect(0, 0, 320, 110, `url(#${s.uid}-boka)`) +
    rect(0, 112, 320, 68, `url(#${id})`, 'opacity=".55"') +
    shapesSvg(s.back, (r) => (r === '0' ? paper : soft(back(r))), emit(1, 0.9)) +
    s.items.map((it) => { const paint = itemPaint(s, it); return itemSvg(it, (r) => soft(paint(r)), emit(scaleOf(it), 1.5)) }).join('') +
    rect(287, 14, 17, 26, '#b8352c', 'rx="2"') + line('M291 20h9M295.500 18v9M291 27h9M292 31v5h7v-5', paper, 1.4) +
    rect(6, 6, 308, 168, 'none', `stroke="${dark}" stroke-width="1.5"`)
}

export const crayon: StyleFn = (s) => {
  const id = `${s.uid}-wax`
  const base = luminance(s.p.bg) > 0.25 ? mix(s.p.bg, '#fffdf5', 0.6) : s.p.bg
  const scratch = pattern(id, 9, line('M0 2L9 3M0 6.5L9 5.500', base, 1.1), -38)
  const back = backPaint(s)
  const wax = (d: string, w: number, c: string, scale = 1) => w > 0 ? line(d, c, Math.max(1.6, w * scale))
    : path(d, c) + path(d, `url(#${id})`, `stroke="${darken(c, 0.25)}" stroke-width="1.8"`)
  return scratch + rect(0, 0, 320, 180, base) +
    s.back.map((x) => wax(wobble(x, IDENTITY, s.rnd, 5), x.w, mix(base, back(x.role), 0.75))).join('') +
    s.items.map((it) => { const paint = itemPaint(s, it); const k = scaleOf(it)
      return propShapes(it.id).map((x) => wax(wobble(x, it.m, s.rnd, 2.2 + k * 1.6), x.w, paint(x.role), k)).join('') }).join('')
}

export const janky: StyleFn = (s) => {
  const clash = (c: string, i: number) => saturate(hueShift(c, [0, 95, 180, 265][i % 4]), 1.6)
  const back = backPaint(s)
  const items = s.items.map((it, i) => {
    const m = [...it.m] as typeof it.m
    const stretch = 0.7 + s.rnd() * 0.7
    m[0] *= stretch
    m[1] *= stretch
    const paint = itemPaint(s, it)
    return wrap(m, shapesSvg(propShapes(it.id), (r) => (r === 'k' || r === 'w' ? paint(r) : clash(paint(r), i)), fillEmit), `stroke-linecap="butt"`)
  }).join('')
  const [x, y] = [30 + s.rnd() * 120, 14 + s.rnd() * 40]
  const [w, h] = [90 + s.rnd() * 100, 60 + s.rnd() * 60]
  const box = line(`M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`, '#000', 1.2, 'stroke-dasharray="4 3"') +
    [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => rect(a - 3, b - 3, 6, 6, '#fff', 'stroke="#000" stroke-width="1"')).join('')
  const scribble = line(`M${n(s.rnd() * 60)} ${n(150 + s.rnd() * 20)}` + times(9, () => `L${n(s.rnd() * 320)} ${n(140 + s.rnd() * 36)}`), clash(s.p.accent, 1), 4)
  return rect(0, 0, 320, 180, saturate(s.p.bg, 1.5)) + `<g transform="rotate(${n(s.rnd() * 10 - 5)} 160 90)">${shapesSvg(s.back, (r) => saturate(back(r), 1.5))}</g>` +
    scribble + items + box
}
