// 光影、材質與網格類畫風
import { propShapes } from '../art/index.ts'
import { backPaint, IDENTITY, itemPaint, itemSvg, scaleOf, shapesSvg, silhouette, type Emit } from '../draw.ts'
import { gridSvg, newGrid, rasterize } from '../raster.ts'
import type { Scene, StyleFn } from '../types.ts'
import { circle, darken, gradient, hueShift, lighten, line, luminance, mix, n, path, rect, saturate, times } from '../util.ts'

const deep = (c: string, to = 0.03) => { let x = c; while (luminance(x) > to) x = darken(x, 0.2); return x }

function rasterScene(s: Scene, cell: number, edge: string | null) {
  const [cols, rows] = [320 / cell, 180 / cell]
  const back = backPaint(s)
  const base = newGrid(cols, rows, s.p.bg)
  s.back.forEach((x) => rasterize(base, cell, x, IDENTITY, back(x.role)))
  for (const it of s.items) {
    const layer = newGrid(cols, rows)
    const paint = itemPaint(s, it)
    propShapes(it.id).forEach((x) => rasterize(layer, cell, x, it.m, paint(x.role)))
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const near = layer[y][x] ?? (edge && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dy, dx]) => layer[y + dy]?.[x + dx]) ? edge : null)
        if (near) base[y][x] = near
      }
    }
  }
  return base
}

export const pixel: StyleFn = (s) => gridSvg(rasterScene(s, 4, s.ink), 4)

export const stitch: StyleFn = (s) => {
  const id = `${s.uid}-thread`
  return `<defs><pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse">` +
    line('M0 0L4 4', '#fff', 1, 'opacity=".28"') + line('M4 0L0 4', '#000', 1, 'opacity=".3"') + rect(0, 0, 4, 4, 'none', 'stroke="#000" stroke-width=".7" stroke-opacity=".35"') +
    `</pattern></defs>${gridSvg(rasterScene(s, 4, null), 4)}${rect(0, 0, 320, 180, `url(#${id})`)}` +
    rect(6, 6, 308, 168, 'none', `stroke="${s.paper}" stroke-width="3" stroke-dasharray="7 5"`)
}

export const glass: StyleFn = (s) => {
  const lead = darken(s.ink, 0.3)
  const vivid = (c: string) => saturate(c, 1.35)
  const back = backPaint(s)
  const emit = (scale: number, width: number): Emit => ({ d, w }, c) => w > 0
    ? `<path d="${d}" fill="none" stroke="${lead}" stroke-width="${n(w + (width * 2) / scale)}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}"/>`
    : `<path d="${d}" fill="${c}" stroke="${lead}" stroke-width="${n(width / scale)}"/>`
  // 大塊不規則格線加上明暗，模擬玻璃片
  const pts = Array.from({ length: 7 }, (_, y) => Array.from({ length: 11 }, (_, x) => [x * 34 - 10 + (s.rnd() - 0.5) * 18, y * 34 - 10 + (s.rnd() - 0.5) * 18]))
  const at = (p: number[]) => `${n(p[0])} ${n(p[1])}`
  const shade = ['', '', '']
  let leads = ''
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 10; x++) {
      const [a, b, c, d] = [pts[y][x], pts[y][x + 1], pts[y + 1][x + 1], pts[y + 1][x]]
      shade[Math.floor(s.rnd() * 3)] += `M${at(a)}L${at(b)}L${at(d)}Z`
      shade[Math.floor(s.rnd() * 3)] += `M${at(b)}L${at(c)}L${at(d)}Z`
      leads += `M${at(b)}L${at(a)}L${at(d)}L${at(b)}`
    }
  }
  return rect(0, 0, 320, 180, vivid(s.p.bg)) + shapesSvg(s.back, (r) => vivid(back(r)), emit(1, 1.8)) + line(leads, lead, 1.3, 'opacity=".7"') +
    s.items.map((it) => { const paint = itemPaint(s, it); return silhouette(it, lead, `stroke-width="${n(6 / scaleOf(it))}"`).replaceAll(' stroke="none"', '') + itemSvg(it, (r) => vivid(paint(r)), emit(scaleOf(it), 2.2)) }).join('') +
    path(shade[0], '#fff', 'opacity=".13"') + path(shade[1], '#000', 'opacity=".13"') + rect(0, 0, 320, 180, 'none', `stroke="${lead}" stroke-width="9"`)
}

export const neon: StyleFn = (s) => {
  const base = deep(mix(s.p.bg, '#08060f', 0.35), 0.02)
  const tube = (c: string) => { let x = saturate(c, 1.5); while (luminance(x) < 0.3) x = lighten(x, 0.15); return x }
  const colors = [tube(s.p.accent), tube(s.second), tube(s.high)]
  const pen = (scale: number, fill: string): Emit => ({ d, w }) => `<path d="${d}" fill="${w > 0 || !fill ? 'none' : fill}" stroke-width="${n(1.7 / scale)}"/>`
  const back = shapesSvg(s.back.slice(0, 24), () => '', pen(1.7, ''))
  const defs = s.items.map((it, i) => `<g id="${s.uid}-t${i}">${itemSvg(it, () => '', pen(scaleOf(it), ''))}</g>`).join('')
  const glow = (i: number, c: string) => silhouette(s.items[i], c, `opacity=".22" stroke-width="${n(9 / scaleOf(s.items[i]))}"`).replaceAll(' stroke="none"', '')
  return `<defs>${defs}</defs>` + rect(0, 0, 320, 180, base) + `<g stroke="${mix(base, colors[1], 0.38)}">${back}</g>` +
    s.items.map((it, i) => { const c = colors[it.tone % 3]
      return glow(i, c) + silhouette(it, base, '') + `<use href="#${s.uid}-t${i}" stroke="${c}"/><g opacity=".5"><use href="#${s.uid}-t${i}" stroke="${lighten(c, 0.7)}"/></g>` }).join('')
}

export const noir: StyleFn = (s) => {
  const id = `${s.uid}-haze`
  const top = luminance(s.p.bg) > luminance(s.p.accent) ? s.p.bg : s.p.accent
  const dark = deep(mix(s.p.bg, s.ink, 0.6), 0.008)
  const depth: Record<string, number> = { 0: 0.1, 1: 0.32, 2: 0.55, 3: 0.72, 4: 0, 5: 0.86, 6: 0.05, a: 0.5, b: 0.6, c: 0, w: 0, k: 0.9 }
  const hero = s.items.find((it) => it.hero) ?? s.items[0]
  return gradient(id, mix(top, s.p.mid, 0.55), top, true) + rect(0, 0, 320, 180, `url(#${id})`) +
    circle(hero.m[4], hero.m[5] - 6, 84, lighten(top, 0.45), 'opacity=".5"') + circle(hero.m[4], hero.m[5] - 6, 58, lighten(top, 0.7), 'opacity=".55"') +
    shapesSvg(s.back, (r) => { const k = depth[r] ?? 0.3; return k ? mix(top, dark, k) : lighten(top, 0.55) }, ({ d, w, role }, c) =>
      w > 0 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" opacity=".6"/>` : `<path d="${d}" fill="${c}"${depth[role] < 0.5 ? ' opacity=".45"' : ''}/>`) +
    s.items.map((it) => itemSvg(it, (r) => (r === 'c' || r === '0' ? lighten(top, 0.6) : r === 'w' || r === 'l' ? mix(dark, top, 0.3) : dark))).join('') +
    rect(0, 0, 320, 14, dark) + rect(0, 166, 320, 14, dark)
}

export const deco: StyleFn = (s) => {
  const base = deep(s.p.bg, 0.035)
  const gold = luminance(s.p.accent) < 0.3 ? lighten(s.p.accent, 0.45) : s.p.accent
  const id = `${s.uid}-gold`
  const fill: Record<string, string> = { 0: base, a: `url(#${id})`, b: mix(base, s.second, 0.55), c: lighten(gold, 0.6), d: mix(base, gold, 0.4), l: lighten(gold, 0.35), w: lighten(gold, 0.8), k: darken(base, 0.4) }
  const emit = (scale: number): Emit => ({ d, w }, c) => w > 0 ? `<path d="${d}" fill="none" stroke="${c.startsWith('url') ? gold : c}" stroke-width="${n(w)}"/>`
    : `<path d="${d}" fill="${c}" stroke="${gold}" stroke-width="${n(1.1 / scale)}"/>`
  const fan = times(25, (i) => { const a = Math.PI + (Math.PI * i) / 24; return `M160 178L${n(160 + Math.cos(a) * 250)} ${n(178 + Math.sin(a) * 250)}` })
  const corner = (sx: number, sy: number) => `<g transform="translate(${sx < 0 ? 320 : 0} ${sy < 0 ? 180 : 0}) scale(${sx} ${sy})">${line('M8 46V26H26V8H46M14 40V32H32V14H40M8 60V54M54 8H60', gold, 1.6)}</g>`
  return gradient(id, lighten(gold, 0.45), darken(gold, 0.25), true) + rect(0, 0, 320, 180, base) + line(fan, mix(base, gold, 0.3), 1) +
    [150, 118, 86].map((r) => circle(160, 178, r, 'none', `stroke="${mix(base, gold, 0.42)}" stroke-width="1.4"`)).join('') +
    `<g opacity=".4">${shapesSvg(s.back.slice(0, 20), (r) => mix(base, r === '5' ? s.ink : s.p.mid, 0.6))}</g>` +
    s.items.map((it) => silhouette(it, base, `stroke-width="${n(7 / scaleOf(it))}"`).replaceAll(' stroke="none"', '') + itemSvg(it, (r) => fill[r] ?? gold, emit(scaleOf(it)))).join('') +
    rect(8, 8, 304, 164, 'none', `stroke="${gold}" stroke-width="1.2"`) + corner(1, 1) + corner(-1, 1) + corner(1, -1) + corner(-1, -1)
}

export const gloss: StyleFn = (s) => {
  const g = (k: string) => `${s.uid}-${k}`
  const back = backPaint(s)
  const hero = s.items.find((it) => it.hero) ?? s.items[0]
  const radial = `<defs><radialGradient id="${g('halo')}"><stop offset="0" stop-color="${lighten(s.p.accent, 0.5)}" stop-opacity=".75"/><stop offset="1" stop-color="${s.p.accent}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="${g('vig')}" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient></defs>`
  const roles = ['a', 'b', 'c', 'd', 'l', 'w', 'k', '0']
  const sets = [0, 1].map((tone) => { const paint = itemPaint(s, { ...hero, tone }); return roles.map((r) => gradient(g(`${r}${tone}`), lighten(paint(r), r === 'k' ? 0.2 : 0.32), mix(paint(r), s.ink, 0.42), true)).join('') }).join('')
  const motes = times(6 + s.detail * 7, () => circle(s.rnd() * 320, s.rnd() * 170, 0.6 + s.rnd() * 1.9, lighten(s.p.accent, 0.6), `opacity="${n(0.3 + s.rnd() * 0.6)}"`))
  return radial + sets + gradient(g('air'), mix(s.p.bg, s.ink, 0.35), mix(s.p.bg, s.p.accent, 0.4), true) + rect(0, 0, 320, 180, `url(#${g('air')})`) +
    shapesSvg(s.back, back, ({ d, w }, c) => w > 0 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" opacity=".5"/>` : `<path d="${d}" fill="${c}" opacity=".78"/>`) +
    circle(hero.m[4], hero.m[5], 118, `url(#${g('halo')})`) +
    s.items.map((it) => silhouette(it, '#000', 'opacity=".34"', 4, 6) + itemSvg(it, (r) => `url(#${g(`${roles.includes(r) ? r : 'a'}${it.tone % 2}`)})`, ({ role, d, w }, c) => w > 0
      ? `<path d="${d}" fill="none" stroke="${itemPaint(s, it)(role)}" stroke-width="${n(w)}"/>` : `<path d="${d}" fill="${c}"/>`)).join('') +
    motes + rect(0, 0, 320, 180, `url(#${g('vig')})`)
}

export const sticker: StyleFn = (s) => {
  const id = `${s.uid}-paper`
  const back = backPaint(s)
  return `<defs><pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse">${circle(3, 3, 1.4, s.paper, 'opacity=".35"')}</pattern></defs>` +
    rect(0, 0, 320, 180, s.p.bg) + shapesSvg(s.back, back) + rect(0, 0, 320, 180, `url(#${id})`) +
    s.items.map((it) => { const k = scaleOf(it); const edge = `stroke-width="${n(9 / k)}"`
      const solid = (c: string, dx: number, dy: number, op = '') => silhouette(it, c, edge + op, dx, dy).replaceAll(' stroke="none"', '').replace(/ fill="none" stroke-width="([\d.]+)"/g, (_, w) => ` fill="none" stroke-width="${n(Number(w) + 9 / k)}"`)
      return solid('#000', 2.5, 4, ' opacity=".28"') + solid('#fff', 0, 0) + itemSvg(it, itemPaint(s, it)) }).join('') +
    times(3, () => { const x = 14 + s.rnd() * 270; const y = s.rnd() < 0.5 ? 2 : 160; return rect(x, y, 34, 11, s.high, `opacity=".7" transform="rotate(${n(s.rnd() * 30 - 15)} ${n(x + 17)} ${y + 5})"`) })
}

export const swiss: StyleFn = (s) => {
  const base = s.rnd() < 0.5 ? s.paper : s.p.bg
  const [a, b, c] = [s.p.accent, s.p.mid, base === s.paper ? s.p.bg : s.paper]
  const cell = 80
  const blocks = times(12, (i) => {
    const [x, y] = [(i % 4) * cell, Math.floor(i / 4) * 60]
    const color = [a, b, c, base][Math.floor(s.rnd() * 4)]
    const kind = Math.floor(s.rnd() * 6)
    if (kind === 0) return path(`M${x} ${y}h80a80 60 0 0 1 -80 60z`, color)
    if (kind === 1) return rect(x, y, 80, 60, color)
    if (kind === 2) return circle(x + 40, y + 30, 28, color)
    if (kind === 3) return path(`M${x} ${y + 60}L${x + 80} ${y + 60}L${x + 80} ${y}z`, color)
    if (kind === 4) return times(4, (k) => rect(x, y + k * 15, 80, 7, color))
    return ''
  })
  const hero = s.items.find((it) => it.hero) ?? s.items[0]
  const disc = base === s.paper ? s.p.bg : s.paper
  const items = [hero, ...s.items.filter((it) => it !== hero).slice(0, 3)]
  return rect(0, 0, 320, 180, base) + blocks + circle(hero.m[4], hero.m[5], 66 * Math.min(1.3, scaleOf(hero)), disc) +
    items.reverse().map((it) => { const paint = itemPaint(s, it); return (it === hero ? '' : circle(it.m[4], it.m[5], 58 * scaleOf(it), disc)) + itemSvg(it, (r) => (r === '0' ? disc : paint(r))) }).join('')
}

export const vapor: StyleFn = (s) => {
  const top = deep(mix(s.p.bg, '#2a0f5c', 0.35), 0.04)
  const hot = saturate(s.p.accent, 1.4)
  const cool = saturate(hueShift(s.p.accent, 170), 1.2)
  const x0 = 90 + s.rnd() * 140
  const g = (k: string) => `${s.uid}-${k}`
  const horizon = 112
  const grid = times(17, (i) => `M160 ${horizon}L${(i - 8) * 70 + 160} 180`) + times(7, (i) => `M0 ${n(horizon + 68 * (i / 6) ** 1.8)}H320`)
  const chrome = (r: string) => (r === 'k' ? s.ink : r === 'w' ? '#fff' : r === 'b' || r === 'd' ? cool : r === 'c' ? '#ffe66b' : `url(#${g('chrome')})`)
  return gradient(g('sky'), top, mix(hot, s.p.mid, 0.35), true) + gradient(g('sun'), '#ffe27a', hot, true) +
    gradient(g('chrome'), '#fff', saturate(mix(hot, cool, 0.35), 1.2), true) +
    rect(0, 0, 320, 180, `url(#${g('sky')})`) + circle(x0, 84, 56, `url(#${g('sun')})`) + times(5, (i) => rect(x0 - 60, 82 + i * 9, 120, 2 + i, mix(hot, s.p.mid, 0.35))) +
    rect(0, horizon, 320, 68, top) + line(grid, cool, 1, 'opacity=".85"') +
    s.items.map((it) => silhouette(it, hot, 'opacity=".55"', -4, 0) + silhouette(it, cool, 'opacity=".55"', 4, 0) + itemSvg(it, chrome, ({ role, d, w }, c) => w > 0
      ? `<path d="${d}" fill="none" stroke="${c.startsWith('url') ? (role === 'l' ? '#fff' : hot) : c}" stroke-width="${n(w)}"/>` : `<path d="${d}" fill="${c}" stroke="${top}" stroke-width="${n(1 / scaleOf(it))}"/>`)).join('') +
    times(22, (i) => rect(0, i * 8 + 3, 320, 1, '#000', 'opacity=".12"'))
}
