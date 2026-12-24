// 武俠、仙俠、古風、音樂、拉力與農場題材的主視覺
import { blob, circle, line, n, path, rect, type Epic, type Pt } from './kit.ts'

type SceneFn = (e: Epic) => void

const bamboo = (e: Epic, x: number, w: number, color: string, leaf: string, op: number) => {
  const lean = e.r(-8, 8)
  let [d, joints, leaves] = ['', '', '']
  for (let i = 0; i < 7; i++) {
    const [y, sx] = [184 - i * 28, x + (lean * i) / 6]
    d += `M${n(sx)} ${y}L${n(sx + lean / 6)} ${y - 26.5}`
    joints += `M${n(sx - w * 0.6)} ${y - 27}h${n(w * 1.2)}`
    if (i > 2) for (let k = 0; k < 4; k++) { const s = e.rnd() < 0.5 ? 1 : -1; const l = e.r(9, 19); const dy = e.r(2, 12); leaves += `M${n(sx)} ${y - 27}q${n(s * l * 0.5)} ${n(dy * 0.1)} ${n(s * l)} ${n(dy)}q${n(-s * l * 0.6)} ${n(-dy * 0.1)} ${n(-s * l)} ${n(-dy)}z` }
  }
  e.add(`<g opacity="${op}">${line(d, color, w)}${line(joints, leaf, 0.8)}${path(leaves, leaf)}</g>`)
}

const crane = (x: number, y: number, s: number, flip = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">${path('M0 0Q-10 -20 -30 -24Q-16 -12 -14 0Q-26 2 -34 8Q-14 10 0 6Q12 4 22 -6L30 -8L22 -9Q14 -4 8 -2Q12 -20 28 -30Q8 -24 0 0Z', '#fff')}${path('M-30 -24Q-22 -18 -18 -10M-34 8Q-26 6 -20 6', 'none', 'stroke="#2a3a50" stroke-width="2"')}${circle(21, -8.4, 1.6, '#e0342a')}</g>`

const skyLantern = (e: Epic, x: number, y: number, s: number) =>
  e.glow(x, y, s * 3.2, '#ffa03a', 0.55).add(path(`M${n(x - s * 0.7)} ${n(y + s)}L${n(x - s)} ${n(y - s * 0.5)}Q${n(x)} ${n(y - s * 1.7)} ${n(x + s)} ${n(y - s * 0.5)}L${n(x + s * 0.7)} ${n(y + s)}Z`, e.v('#ff9a3a', '#fff0b0')))

export const FRONTIER: Record<string, SceneFn> = {
  // 雪夜石橋，兩個人只差一把刀
  snowblade: (e) => {
    e.sky([0, '#cfd6da'], [0.5, '#eef0ec'], [1, '#aeb8be']).add(circle(204, 62, 36, '#c8362c')).glow(204, 62, 74, '#e8685a', 0.3)
    e.ridge([[-5, 98], [44, 52], [84, 92], [150, 82], [224, 98], [276, 60], [325, 90]], 9, e.lin([[0, '#7a8a94', 0.75], [1, '#eef0ec', 0.1]])).mist(98, 30, '#f6f7f2', 0.9)
    e.ridge([[-5, 120], [50, 98], [110, 120], [210, 116], [270, 96], [325, 114]], 7, e.lin([[0, '#4a5a66', 0.8], [1, '#eef0ec', 0.15]])).mist(124, 34, '#f8f8f4', 0.95)
    e.add(path('M20 146Q160 82 300 146L300 158Q160 100 20 158Z', e.v('#3a444e', '#161c22')) + path('M20 146Q160 82 300 146L300 143Q160 78 20 143Z', '#fff') + path('M88 182V142Q160 104 232 142V182H214Q208 130 160 130Q112 130 106 182Z', '#1c232a'))
    let rail = 'M24 136Q160 72 296 136'
    for (let i = 0; i < 15; i++) { const t = i / 14; const y = (1 - t) ** 2 * 145 + 2 * t * (1 - t) * 81 + t * t * 145; rail += `M${n(24 + t * 272)} ${n(y)}v-9` }
    e.add(line(rail, '#161c22', 1.5))
    e.figure('robe', 118, 118, 47, '#11161b', '', 1).figure('cloak', 218, 121, 49, '#11161b', '', -1)
    e.add(path('M116 78Q94 70 74 82Q88 82 84 90Q100 82 114 86Z', '#d0281e') + line('M133 94L172 72', '#e8eef2', 1.7) + line('M204 92L176 106', '#11161b', 2.2) + line('M202 90L214 98', '#c8a050', 1.2))
    for (const [x, w, o] of [[6, 5, 1], [24, 3.4, 0.85], [44, 2.4, 0.5], [282, 2.6, 0.5], [300, 4, 0.9], [316, 5.4, 1]]) bamboo(e, x, w, '#1f2a2a', '#26332f', o)
    for (let i = 0; i < 130; i++) e.add(circle(e.r(0, 320), e.r(0, 180), e.r(0.5, 2.3), '#fff', `opacity="${n(e.r(0.4, 1))}"`))
    e.add(path('M-5 182V168Q80 158 160 170Q250 160 325 168V182Z', '#fff') + rect(292, 14, 13, 26, '#c8281e') + line('M296 19h5M298.5 17v8M296 28h5v7h-5z', '#fff', 1)).vignette(0.28, '#2a343c')
  },
  // 仙門只開一次，只容一人
  ascension: (e) => {
    e.sky([0, '#1a2a6a'], [0.4, '#6a7ad0'], [0.7, '#ffc8d8'], [1, '#8ad8e0']).stars(70, 70).glow(196, 58, 130, '#fff4d8', 0.95)
    e.add(circle(196, 56, 45, 'none', 'stroke="#fff4c8" stroke-width="5"') + circle(196, 56, 50, 'none', 'stroke="#ffdc8a" stroke-width="1"') + circle(196, 56, 42, e.rad([[0, '#fff'], [0.6, '#ffeec0', 0.8], [1, '#ffd0e0', 0.3]]))).shafts(196, 56, 50, 130, 9, 170, '#fffbe0', 0.55)
    const isle = (x: number, y: number, w: number, tiers: number) => {
      const under = e.jag([[x + w, y], [x + w * 0.5, y + w * 0.7], [x, y + w * 1.35], [x - w * 0.45, y + w * 0.65], [x - w, y]], w * 0.1)
      e.add(path(`M${n(x - w)} ${y}Q${n(x)} ${n(y - w * 0.32)} ${n(x + w)} ${y}` + under.map(([a, b]) => `L${n(a)} ${n(b)}`).join('') + 'Z', e.lin([[0, '#8fd8b8'], [0.16, '#5a7ab0'], [1, '#c8b0e0', 0.35]])))
      e.pagoda(x, y - w * 0.1, w * 0.72, tiers, '#2c3a78', '#f4dcc8', '#ffd88a')
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) e.add(circle(x + s * w * (0.48 + i * 0.15), y - w * 0.12 + i * 1.5, w * 0.13, i % 2 ? '#ff9ac0' : '#ffd0e0'))
      e.add(path(`M${n(x + w * 0.3)} ${y}q${n(w * 0.1)} ${n(w)} ${n(-w * 0.05)} ${n(w * 2)}h${n(w * 0.12)}q${n(w * 0.06)} ${n(-w)} ${n(w * 0.02)} ${n(-w * 2)}z`, e.lin([[0, '#fff', 0.9], [1, '#fff', 0]])))
    }
    isle(276, 62, 24, 2); isle(120, 74, 19, 2)
    e.clouds(118, 17, 10, '#fff', '#f0c8e0', 0.65)
    isle(52, 96, 46, 4)
    for (let i = 0; i < 9; i++) e.add(rect(120 + i * 8.4, 138 - i * 9.4, 17, 2.6, '#fffbe8', `opacity="${n(1 - i * 0.07)}"`))
    e.clouds(146, 24, 10, '#fff', '#c8d0f8', 0.95)
    e.add(path('M60 180Q150 160 204 118', 'none', `stroke="${e.lin([[0, '#7af0ff', 0], [1, '#e8ffff']], [0, 0, 1, 0])}" stroke-width="7" opacity=".7"`)).glow(214, 114, 34, '#a8f8ff', 0.9)
    e.add(path('M180 126L246 100L250 101L247 105L184 131Z', e.lin([[0, '#5ac8e0'], [1, '#fff']], [0, 0, 1, 0])) + path('M190 118l5 10l3 -1.4l-5 -10z', '#ffd06a')).figure('robe', 217, 113, 44, '#1c2456', '#fff', 1).add(path('M212 78Q190 74 176 88Q192 84 204 92Z', '#ff6a8a'))
    e.add(crane(96, 34, 0.5) + crane(128, 24, 0.34) + crane(288, 118, 0.42, -1)).clouds(172, 26, 10, '#fff', '#e0d0f4', 0.95).motes(26, '#fffbe0').vignette(0.35, '#1a1a5a')
  },
  // 上元夜，城裡有一盞燈不該亮
  lanternnight: (e) => {
    e.sky([0, '#0a0c28'], [0.5, '#2a1e54'], [0.8, '#b8483a'], [1, '#1c0c20']).stars(90, 80).glow(160, 108, 150, '#ff9a3a', 0.7)
    for (const [x, w, t] of [[34, 44, 2], [94, 38, 3], [232, 40, 3], [290, 46, 2]]) e.pagoda(x, 122, w, t, '#1c1030', '#5a2434', '#ffc05a')
    e.pagoda(162, 124, 84, 4, e.v('#4a2048', '#180a20'), '#8a2c2c', '#ffdc7a').mist(118, 30, '#ff9a4a', 0.55)
    let roofs = ''
    for (let x = -10; x < 330; x += 25) { const y = 130 + e.r(-4, 4); roofs += `M${n(x - 4)} ${n(y)}Q${n(x + 4)} ${n(y - 1)} ${n(x + 8)} ${n(y - 8)}H${n(x + 21)}Q${n(x + 25)} ${n(y - 1)} ${n(x + 33)} ${n(y)}V144H${n(x - 4)}Z` }
    e.add(path(roofs, '#150a1e')).water(142, '#7a2c3c', '#10081c', 162, '#ffcf7a', 2.4)
    for (let i = 0; i < 44; i++) { const t = e.rnd(); skyLantern(e, e.r(4, 316), 104 - t * 98, 1.5 + (1 - t) * 2.6 * e.rnd() + 0.6) }
    for (const [x, y, s] of [[44, 42, 9], [272, 30, 11], [232, 62, 6], [98, 22, 6]]) skyLantern(e, x, y, s)
    for (let i = 0; i < 20; i++) { const [x, y] = [e.r(6, 314), e.r(147, 166)]; e.glow(x, y, 8, '#ffb04a', 0.7, 4).add(path(`M${n(x - 3)} ${n(y)}q3 3 6 0l-1 -3q-2 -2 -4 0z`, '#ffe6a0')) }
    e.add(path('M-5 182V172Q70 140 156 170L162 182Z', '#0c0614') + line('M-5 160Q70 128 156 160M20 152V146M50 146V140M80 145V139M110 149V143M138 156V150', '#d8602a', 1.3))
    e.figure('dress', 72, 152, 41, '#0c0614', '#ffb45a').add(path('M46 112Q74 84 104 110Q96 106 90 111Q82 106 75 111Q68 106 60 111Q53 107 46 112Z', e.v('#ff6a4a', '#8a1c2a')) + line('M75 98L77 134', '#ffd08a', 1) + line('M88 132L104 128V136', '#0c0614', 1)).glow(104, 141, 15, '#8ff0ff', 1).add(rect(101, 136, 6, 9, '#e8ffff'))
    e.motes(22, '#ffcf7a').vignette(0.58, '#05030e')
  },
  // 最後一個和弦拖住了整個宇宙
  finale: (e) => {
    e.sky([0, '#0a0618'], [0.6, '#3a1450'], [1, '#0c0614']).stars(140, 120).glow(160, 72, 160, '#ff9ac8', 0.6).glow(160, 78, 74, '#ffe8b0', 0.95)
    for (let i = 0; i < 30; i++) {
      const [a, k] = [i * 0.42, 34 + i * 3.4]
      e.add(line(`M160 82C${n(160 + Math.cos(a) * k)} ${n(82 + Math.sin(a) * k * 0.7)} ${n(160 + Math.cos(a + 0.8) * k * 1.7)} ${n(74 + Math.sin(a + 0.8) * k)} ${n(160 + Math.cos(a + 1.5) * k * 2.3)} ${n(68 + Math.sin(a + 1.5) * k * 1.1)}`, ['#ffd88a', '#ff8ac0', '#8ad8ff', '#c8a0ff'][i % 4], e.r(0.5, 2.6), `opacity="${n(e.r(0.3, 0.8))}"`))
    }
    for (let i = 0; i < 5; i++) { const y = 20 + i * 6; e.add(line(`M-5 ${y + 30}C70 ${y - 22} 130 ${y + 56} 190 ${y + 16}S290 ${y - 14} 325 ${y + 24}`, '#fff4d8', 0.7, 'opacity=".75"')) }
    for (const [x, y] of [[34, 34], [72, 28], [116, 52], [222, 38], [262, 32], [294, 48]]) e.glow(x, y, 11, '#ffe8b0', 0.7).add(`<ellipse cx="${x}" cy="${y}" rx="4.4" ry="3.2" transform="rotate(-20 ${x} ${y})" fill="#fffbe8"/>` + line(`M${x + 4} ${y - 1}V${y - 19}q7 3 6 10`, '#fffbe8', 1.4))
    for (const s of [-1, 1]) {
      const X = (x: number) => 160 + s * x
      e.add(path(`M${X(172)} -5H${X(98)}Q${X(142)} 34 ${X(120)} 86Q${X(112)} 124 ${X(134)} 182H${X(172)}Z`, e.lin([[0, '#c0283c'], [0.5, '#7a1428'], [1, '#2a0612']], s > 0 ? [0, 0, 1, 0] : [1, 0, 0, 0])) + line(`M${X(114)} 4Q${X(150)} 44 ${X(130)} 92Q${X(124)} 130 ${X(146)} 182M${X(134)} -5Q${X(164)} 44 ${X(146)} 100`, '#3a0814', 1.6) + path(`M${X(124)} 86q${s * 18} -5 ${s * 40} 0v6q${s * -20} -5 ${s * -40} 0z`, '#ffcf7a'))
    }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 13 + r * 3; i++) {
      const a = Math.PI * (0.08 + (0.84 * i) / (12 + r * 3))
      const [x, y] = [160 - Math.cos(a) * (60 + r * 23), 134 + Math.sin(a) * 6 + r * 10]
      e.add(path(`${blob(x, y - 11, 2.5)}M${n(x - 5)} ${n(y + 4)}Q${n(x - 5)} ${n(y - 8)} ${n(x)} ${n(y - 8.4)}Q${n(x + 5)} ${n(y - 8)} ${n(x + 5)} ${n(y + 4)}Z`, r ? '#0a0412' : '#1c0a26') + line(`M${n(x - 6)} ${n(y - 7)}L${n(x + 5)} ${n(y - 1)}`, '#ffcf8a', 0.7))
    }
    e.add(path('M122 182L132 166H188L198 182Z', e.v('#7a3a2a', '#1a0810')) + line('M132 166H188', '#ffe0a0', 1))
    e.add(path('M160 98q7 0 6 9q-1 6 -4 7l8 3q8 -14 20 -23l4 3q-10 16 -18 28l-3 16l5 25h-8l-8 -20l-8 20h-8l4 -25l-4 -17q-12 -7 -22 -20l3 -4q12 9 22 13l5 -1q-4 -2 -4 -6q-1 -8 6 -8z', '#07030c', 'stroke="#ffe0a0" stroke-width=".8"') + line('M192 95L212 78', '#fff', 1)).glow(212, 78, 17, '#fff', 1).motes(36, '#ffe8b0').vignette(0.6, '#04020a')
  },
  // 永晝之前的最後一個賽段
  aurorarally: (e) => {
    e.sky([0, '#030a1e'], [0.5, '#0c3454'], [0.8, '#3a8a9c'], [1, '#0a2030']).stars(150, 90)
    for (const [y, c, o] of [[26, '#5affb0', 0.55], [44, '#4ac8ff', 0.45], [14, '#c07aff', 0.4]] as const) for (let i = 0; i < 46; i++) { const x = i * 7.4 - 6; const top = y + Math.sin(i * 0.24 + y) * 15 + e.r(-3, 3); e.add(rect(x, top - 14, 8.4, 58 + e.r(0, 20), e.lin([[0, c, 0], [0.62, c, o], [1, c, 0]]))) }
    e.peak(70, 48, 84, 120, '#b8e8f0', '#1c4460', '#fff').peak(258, 38, 100, 120, '#b8e8f0', '#1c4460', '#fff', -1).mist(114, 26, '#bff4ec', 0.6)
    e.ridge([[-5, 116], [100, 112], [200, 116], [325, 110]], 3, e.v('#d8f4f6', '#3a6a84'))
    let pines = ''
    for (let i = 0; i < 26; i++) { const x = i < 13 ? e.r(-5, 86) : e.r(238, 325); const h = e.r(16, 38); const y = 126 + e.r(-6, 7); for (let k = 0; k < 4; k++) pines += `M${n(x - h * (0.13 + k * 0.05))} ${n(y - h * 0.62 + k * h * 0.2)}L${n(x)} ${n(y - h + k * h * 0.18)}L${n(x + h * (0.13 + k * 0.05))} ${n(y - h * 0.62 + k * h * 0.2)}Z` }
    e.add(path(pines, '#07202e') + path('M150 114C186 126 92 138 58 182H326C288 150 214 138 172 114Z', e.v('#a8d8e4', '#e8fbff')) + line('M156 116C186 128 114 140 92 182M166 116C206 130 238 148 288 182', '#5a9ab0', 1.8, 'opacity=".7"'))
    for (let i = 0; i < 46; i++) { const t = e.rnd(); e.add(circle(236 + t * 84 + e.r(-7, 7), 158 - t * 24 + e.r(-17, 13), e.r(3, 13) * (0.5 + t), '#fff', `opacity="${n(e.r(0.12, 0.42))}"`)) }
    e.shafts(108, 142, 164, 190, 6, 130, '#fff8d0', 0.8).add(`<g transform="translate(170 142) rotate(-7)">${`<ellipse cx="4" cy="29" rx="78" ry="6" fill="#0a2030" opacity=".45"/>`}${path('M-70 14Q-72 0 -56 -4L-28 -10L-8 -30Q4 -34 34 -32L54 -12L70 -8Q76 4 70 18H-66Z', e.lin([[0, '#ffb04a'], [0.45, '#f0641c'], [1, '#6a1c0a']]))}${path('M-24 -10L-6 -27H12V-10ZM16 -27H32L48 -11H16Z', e.v('#c8f4ff', '#0c2c40'))}${path('M-70 6H72V13H-70ZM56 -12L52 -30H80V-24H64L68 -9Z', '#0a1420')}${path('M-14 -6H30V8H-14Z', '#fff')}${line('M0 -3L-4 5M4 -3H11L6 5M16 -3H23V1H16V5H23', '#0a1420', 1.8)}${line('M-56 -4L-28 -10L-8 -30Q4 -34 34 -32', '#fff0d0', 1.2)}${[-42, 46].map((x) => circle(x, 17, 13.5, '#070c12') + circle(x, 17, 7.4, '#d8e8f0') + line(`M${x - 6} 17h12M${x} 11v12M${x - 4} 13l8 8M${x + 4} 13l-8 8`, '#3a5a6a', 1.2)).join('')}${[-62, -56].map((x) => circle(x, 0, 3.4, '#fffbe0')).join('')}</g>`).glow(108, 149, 32, '#fff8d0', 1)
    e.streaks(150, '#fff', 13, -2, 0.55, 0.8).motes(24, '#fff', [0, 0, 320, 180], 1.8).vignette(0.52, '#010814')
  },
  // 風暴前的最後一次收割
  harvest: (e) => {
    e.sky([0, '#2a3450'], [0.42, '#7a6a80'], [0.62, '#ffb45a'], [1, '#d87a2a']).glow(76, 102, 140, '#fff0b0', 1).add(circle(76, 98, 15, '#fffbe0'))
    e.clouds(26, 28, 9, '#5a607c', '#2a3048', 0.95).clouds(48, 17, 10, '#d08a6a', '#4a4660', 0.7).streaks(90, '#c8d0e8', -5, 22, 0.22)
    e.add(line('M272 30L262 52L270 56L256 84', '#fffbe0', 1.5)).glow(264, 50, 40, '#e8e8ff', 0.7).shafts(76, 98, 180, 360, 15, 230, '#fff4c0', 0.35)
    e.ridge([[-5, 108], [80, 102], [180, 108], [325, 98]], 3, e.v('#a86a3a', '#d89a3a'))
    const mill = e.lin([[0, '#ffe0a8'], [0.4, '#9a5a3a'], [1, '#2a1a24']], [0, 0, 1, 0])
    e.add(path('M196 122L204 56H232L240 122Z', mill) + path('M200 58Q218 34 236 58Z', '#3a1c20') + rect(212, 100, 12, 22, '#2a1418') + rect(213, 72, 10, 10, '#ffe08a')).glow(218, 77, 15, '#ffd070', 0.8)
    for (let i = 0; i < 4; i++) e.add(`<g transform="translate(218 54) rotate(${18 + i * 90})">${rect(-1.2, -54, 2.4, 54, '#2a1418')}${path('M1 -52H14V-11H1Z', '#ffe8c0', 'opacity=".92"')}${line('M1 -42H14M1 -32H14M1 -22H14M7.5 -52V-11', '#7a4a34', 0.7)}</g>`)
    e.add(circle(218, 54, 3.4, '#2a1418') + path('M262 120V98L276 86L290 98V120Z', '#8a2a24') + path('M258 100L276 84L294 100L290 100L276 88L262 100Z', '#2a1418') + rect(271, 106, 10, 14, '#ffd88a'))
    const field = (y: number, a: string, b: string, h: number, count: number) => {
      e.ridge([[-5, y], [90, y - 4], [200, y + 3], [325, y - 5]], 2, e.v(a, b))
      let [stalk, ears] = ['', '']
      for (let i = 0; i < count; i++) { const [x, k] = [e.r(-5, 325), h * e.r(0.7, 1.2)]; const by = y + e.r(0, h * 0.6); stalk += `M${n(x)} ${n(by + k * 0.4)}q0 ${n(-k * 0.8)} ${n(k * 0.3)} ${n(-k)}`; ears += `M${n(x + k * 0.3)} ${n(by - k * 0.6)}q${n(k * 0.24)} ${n(-k * 0.2)} ${n(k * 0.2)} ${n(-k * 0.5)}q${n(-k * 0.3)} ${n(k * 0.14)} ${n(-k * 0.2)} ${n(k * 0.5)}z` }
      e.add(line(stalk, b, Math.max(0.6, h * 0.045)) + path(ears, a))
    }
    field(120, '#ffd87a', '#b8742a', 7, 130)
    e.add(path('M112 134V122H132L136 110H150V134Z', '#a82a20') + path('M138 112H148V121H136Z', '#ffe8b0') + rect(118, 112, 2.6, 10, '#2a1418') + circle(119, 134, 6, '#1a1014') + circle(145, 131, 9.4, '#1a1014') + circle(145, 131, 4, '#ffcf5a') + circle(119, 134, 2.4, '#ffcf5a')).glow(110, 126, 16, '#fff4c0', 0.7)
    field(138, '#ffc85a', '#9a5a1e', 12, 110)
    e.figure('stand', 56, 160, 46, '#1a0f14', '#ffe8b0').add(path('M43 117Q56 104 69 117Q56 121 43 117Z', '#1a0f14') + line('M66 142L78 104', '#1a0f14', 1.8) + path('M78 104Q94 100 98 114Q90 106 77 109Z', '#dfe6ee') + path('M84 160q-2 -12 5 -13l2 -6l3 4l5 1l-3 4q2 6 1 10z', '#1a0f14'))
    field(162, '#f0a83a', '#4a2412', 22, 80)
    const seeds: Pt[] = Array.from({ length: 14 }, () => [e.r(0, 320), e.r(70, 150)])
    e.add(seeds.map(([x, y]) => path(`M${n(x)} ${n(y)}l4 -1l-3 2.4z`, '#ffe8a8')).join('')).motes(22, '#fff0b0').vignette(0.5, '#1a0c10')
  },
}
