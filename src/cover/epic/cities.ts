// 都市、工業與競速題材的主視覺
import { blob, circle, line, mix, n, path, rect, type Epic, type Pt } from './kit.ts'

type SceneFn = (e: Epic) => void

const gearD = (x: number, y: number, r: number, teeth: number) => {
  let d = ''
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2
    const k = i % 4 < 2 ? r : r * 0.82
    d += `${i ? 'L' : 'M'}${n(x + Math.cos(a) * k)} ${n(y + Math.sin(a) * k)}`
  }
  return `${d}ZM${n(x - r * 0.4)} ${n(y)}a${n(r * 0.4)} ${n(r * 0.4)} 0 1 0 ${n(r * 0.8)} 0a${n(r * 0.4)} ${n(r * 0.4)} 0 1 0 ${n(-r * 0.8)} 0Z`
}

// 等角方塊：頂、左、右三面
const iso = (x: number, y: number, w: number, h: number, top: string, left: string, right: string) =>
  path(`M${n(x)} ${n(y - h)}l${n(w)} ${n(-w / 2)}l${n(-w)} ${n(-w / 2)}l${n(-w)} ${n(w / 2)}Z`, top) + path(`M${n(x)} ${n(y - h)}V${n(y)}L${n(x - w)} ${n(y - w / 2)}V${n(y - h - w / 2)}Z`, left) + path(`M${n(x)} ${n(y - h)}V${n(y)}L${n(x + w)} ${n(y - w / 2)}V${n(y - h - w / 2)}Z`, right)

export const CITIES: Record<string, SceneFn> = {
  // 調度中心看出去，全城只剩一格
  lastwatt: (e) => {
    e.sky([0, '#04060e'], [0.6, '#10233c'], [0.85, '#2f5a72'], [1, '#0a1422']).stars(150, 110).glow(214, 118, 110, '#ffab4a', 0.55)
    e.city(-4, 324, 140, 24, 62, '#0c1a2c').mist(128, 30, '#2f5a72', 0.4)
    e.city(-4, 324, 152, 18, 58, '#070f1c')
    e.add(rect(202, 54, 24, 98, e.lin([[0, '#1c3048'], [1, '#0a1422']], [0, 0, 1, 0])) + path('M202 54L214 40L226 54Z', '#1c3048') + line('M214 40V18', '#3a5a78', 1.2))
    for (let y = 0; y < 13; y++) for (let x = 0; x < 4; x++) e.add(rect(205 + x * 5, 60 + y * 7, 3, 4, y === 4 && x === 2 ? '#fff2c0' : '#16263a'))
    e.glow(216.5, 90, 28, '#ffc25a', 1).shafts(216, 90, 150, 212, 5, 120, '#ffe2a0', 0.4).glow(214, 18, 8, '#ff4a3a', 1)
    e.add(path('M-5 -5H325V8H-5ZM-5 -5H10V150H-5ZM310 -5H325V150H310ZM104 -5H109V150H104Z', '#05080f') + path('M-5 182V146H325V182Z', e.v('#18283c', '#05080f')) + line('M-5 146H325', '#4a7a94', 1))
    for (let i = 0; i < 40; i++) e.add(rect(14 + (i % 20) * 15, 154 + Math.floor(i / 20) * 9, 9, 4.6, i === 27 ? '#ffc25a' : i % 7 === 3 ? '#7a2a24' : '#24384e'))
    e.glow(123, 165, 14, '#ffc25a', 0.9).figure('stand', 66, 178, 88, '#03060c', '#5a8aa4')
    e.add(`<g transform="translate(282 100)">${rect(-13, -24, 26, 46, 'none', 'stroke="#9ad0e8" stroke-width="2"')}${rect(-5, -29, 10, 4, '#9ad0e8')}${rect(-9.5, 12, 19, 6.6, '#ff6a3a')}</g>`).glow(282, 116, 22, '#ff6a3a', 0.8).vignette(0.6)
  },
  // 整座城的時間慢了七分鐘
  timeheist: (e) => {
    e.sky([0, '#0a0620'], [0.5, '#4a1a7a'], [0.8, '#e83a9a'], [1, '#1a0a30']).glow(196, 78, 130, '#c8ff5a', 0.4).glow(196, 78, 90, '#ff6ac0', 0.7)
    e.add(circle(196, 76, 60, '#180a34') + circle(196, 76, 60, 'none', 'stroke="#d8ff5a" stroke-width="2.4"') + circle(196, 76, 53, e.rad([[0, '#fff'], [0.5, '#f0c8ff'], [1, '#9a4ae0']]), 'opacity=".92"'))
    for (let i = 0; i < 60; i++) { const a = i * 0.1047; const k = i % 5 ? 49 : 43; e.add(line(`M${n(196 + Math.cos(a) * k)} ${n(76 + Math.sin(a) * k)}L${n(196 + Math.cos(a) * 52)} ${n(76 + Math.sin(a) * 52)}`, '#2a0e4a', i % 5 ? 0.6 : 2)) }
    e.add(path('M196 76L196 33A43 43 0 0 1 225 44Z', '#ff3a8a', 'opacity=".45"') + path('M193.6 80L195 36H197L198.4 80ZM192 75L224 97L225 95L198 72Z', '#2a0e4a') + circle(196, 76, 4, '#2a0e4a'))
    e.city(-4, 324, 150, 30, 78, '#22104a', '#ff8ad0', 0.24).mist(136, 40, '#ff4aa8', 0.4).city(-4, 146, 182, 40, 104, '#10062a', '#d8ff5a', 0.18, 15).city(236, 324, 182, 40, 100, '#10062a', '#7af0ff', 0.22, 15)
    for (const [x, y, w, h, c] of [[40, 86, 7, 30, '#ff4aa8'], [96, 104, 20, 9, '#7af0ff'], [276, 98, 7, 32, '#d8ff5a'], [298, 122, 16, 9, '#ff4aa8']] as const) e.add(rect(x, y, w, h, 'none', `stroke="${c}" stroke-width="1.6"`) + rect(x + 2, y + 2, w - 4, h - 4, c, 'opacity=".75"')).glow(x + w / 2, y + h / 2, 24, c, 0.6)
    e.add(path('M112 182V152H232V182Z', '#080318') + line('M112 152H232', '#ff8ad0', 1.4) + rect(120, 145, 12, 7, '#080318'))
    e.add(path('M166 118Q172 112 177 117Q180 122 176 126L186 132L196 126L198 130L186 138L178 135L176 142L188 146L186 158L182 157L183 149L170 147L160 158L148 156L149 152L158 152L166 140L166 130L156 136L150 146L146 144L152 132L166 124Q164 121 166 118Z', '#080318', 'stroke="#d8ff5a" stroke-width=".8" transform="translate(0 -7)"') + path('M160 118Q142 112 128 122Q144 122 158 128Z', '#ff3a8a'))
    e.streaks(110, '#e8c8ff', -3, 13, 0.32).motes(12, '#d8ff5a').vignette(0.6, '#04010e')
  },
  // 紅線區最後三圈
  redline: (e) => {
    e.sky([0, '#12060e'], [0.36, '#7a1a22'], [0.55, '#ff7a3a'], [0.62, '#ffd08a'], [1, '#1a0a10']).glow(196, 100, 130, '#ffe0a0', 0.95).add(circle(196, 98, 18, '#fff8e0'))
    e.ridge([[-5, 98], [60, 82], [120, 102], [240, 104], [290, 88], [325, 96]], 5, '#5a1a22').add(path('M-5 72L70 92V106H-5Z', '#1c0c14') + line('M-5 72L70 92', '#ffb06a', 1))
    e.add(path(Array.from({ length: 90 }, () => { const x = e.r(-4, 68); return blob(x, 76 + x * 0.27 + e.r(2, 22), 0.9) }).join(''), '#ffcf9a', 'opacity=".7"'))
    e.add(path('M172 104H208L420 182H-60Z', e.v('#4a2a30', '#120a10')) + path('M172 104L-60 182H-20L176 104ZM208 104L420 182H380L204 104Z', '#e8e0dc') + path('M154 110L132 118L146 118L164 110ZM108 126L74 138L94 138L124 126ZM40 150L-8 166L22 166L64 150ZM226 110L248 118L234 118L216 110ZM272 126L306 138L286 138L256 126Z', '#d8202a'))
    e.add(line('M190 104L188 182', '#ffd08a', 1.4, 'stroke-dasharray="4 8" opacity=".5"'))
    for (const [x, y, w, c] of [[-10, 126, 120, '#ff5a3a'], [-10, 136, 90, '#ffd08a'], [206, 118, 120, '#ff5a3a'], [230, 132, 100, '#ffd08a'], [-10, 150, 70, '#ff8a4a']] as const) e.add(rect(x, y, w, 1.6, e.lin([[0, c, 0], [0.5, c, 0.85], [1, c, 0]], [0, 0, 1, 0])))
    const red = e.lin([[0, '#ff8a5a'], [0.35, '#e0202a'], [1, '#4a0a14']])
    e.glow(150, 164, 110, '#000', 0.7, 14).add(path('M72 164Q66 142 84 134L112 128L136 110Q160 104 184 110L206 128L234 134Q252 142 246 164L232 170H86Z', red))
    e.add(path('M118 128L140 113Q160 108 180 113L200 128Q160 122 118 128Z', e.v('#ffd8b0', '#241018')) + path('M62 122H258V128H62ZM74 128H80V140H74ZM240 128H246V140H240Z', '#1a0c12') + path('M92 142Q104 138 122 146L118 152L94 150ZM228 142Q216 138 198 146L202 152L226 150Z', '#fffbe8') + path('M130 150H190L184 164H136Z', '#14080e') + line('M136 154H186M138 158H184M159 134L156 126M161 134L164 126', '#5a2a30', 1) + path('M150 126L146 150H154L156 126ZM170 126L174 150H166L164 126Z', '#fff4e0', 'opacity=".9"'))
    e.add(path('M74 152H96V174Q85 180 74 174ZM246 152H224V174Q235 180 246 174Z', '#0a0508') + line('M84 134L112 128L136 110M184 110L206 128L234 134', '#ffd8b0', 1.2) + path('M70 164H250L244 171H76Z', '#14080e'))
    e.glow(106, 147, 44, '#fff4c8', 1).glow(214, 147, 44, '#fff4c8', 1).glow(74, 176, 34, '#ffb06a', 0.5, 10).motes(34, '#ffb45a', [0, 120, 320, 180], 1.3).vignette(0.6)
  },
  // 機械共和國的第一個早晨
  gearunion: (e) => {
    e.sky([0, '#2a0a0c'], [0.5, '#b8281e'], [0.85, '#ffb05a'], [1, '#4a120e']).glow(160, 110, 160, '#ffd890', 0.85).shafts(160, 118, 180, 360, 17, 260, '#ffe8b0', 0.4)
    e.add(path(gearD(160, 92, 74, 16), '#5a1410', 'opacity=".75" fill-rule="evenodd"') + path(gearD(262, 40, 32, 12) + gearD(56, 46, 26, 11), '#4a100e', 'opacity=".7" fill-rule="evenodd"'))
    e.city(-4, 324, 150, 12, 40, '#5a1812')
    for (const [x, h] of [[24, 74], [44, 92], [276, 88], [298, 70]]) e.add(path(`M${x - 6} 150L${x - 4} ${150 - h}H${x + 4}L${x + 6} 150Z`, '#3a0e0c') + rect(x - 5, 150 - h, 10, 3, '#ffb05a'))
    for (const [x, y] of [[28, 66], [48, 48], [280, 52], [302, 70]]) e.glow(x + 8, y - 6, 30, '#ffd8b0', 0.45, 14)
    e.mist(146, 34, '#ffbf70', 0.6)
    const bot = (x: number, y: number, s: number, c: string, eye: string) => e.add(`<g transform="translate(${x} ${y}) scale(${s})">${path('M-16 -58H16V-34H-16ZM-3 -34H3V-29H-3ZM-22 -29H22L18 4H-18ZM-14 4H-4V30H-14ZM4 4H14V30H4ZM-32 -28L-22 -28L-24 4L-32 2ZM22 -28L30 -30L42 -62L34 -65L22 -40Z', c)}${line('M-16 -58H16M-22 -29H22', '#ffd890', 1.6)}${circle(-7, -46, 3.4, eye)}${circle(7, -46, 3.4, eye)}${line('M0 -58V-68', c, 2)}</g>`)
    for (let i = 0; i < 9; i++) bot(18 + i * 36, 150 + (i % 2) * 4, 0.42, '#4a1410', '#ffe6a0')
    for (let i = 0; i < 6; i++) bot(10 + i * 60, 172, 0.72, '#2a0a0a', '#ffe6a0')
    bot(160, 146, 1.16, e.v('#7a2018', '#1a0606'), '#fff6d0')
    e.add(line('M206 82L212 12', '#1a0606', 2.6) + path('M212 12Q236 2 258 14Q276 22 296 12L292 52Q272 62 254 52Q234 42 209 50Z', e.lin([[0, '#ff5a3a'], [0.5, '#c01a18'], [1, '#ff6a40']], [0, 0, 1, 0])) + path(gearD(250, 32, 12, 9), '#ffe0a0', 'fill-rule="evenodd"'))
    e.add(path('M130 180H190L184 170H136Z', '#ffcf80') + path('M156 162h8v8h-8zM154 162h12v2h-12z', '#1a0606')).motes(22, '#ffe0a0').vignette(0.55, '#140404')
  },
  // 您還有一塊空地
  groundzero: (e) => {
    e.sky([0, '#0e6a94'], [0.5, '#6ecbe0'], [0.8, '#fbeec0'], [1, '#e8b878']).glow(248, 60, 110, '#fffbe0', 0.9).add(circle(248, 58, 14, '#fffdf0')).clouds(54, 13, 8, '#fff', '#d0f0f4', 0.6)
    e.city(-4, 324, 134, 16, 66, '#5aa8bc').mist(122, 34, '#e8faf4', 0.7).city(-4, 118, 156, 24, 78, '#1d6a86', '#fff2b8', 0.3).city(214, 324, 156, 24, 80, '#1d6a86', '#fff2b8', 0.3)
    e.add(line('M88 156V42H132M88 50L74 42V50M132 42V68M240 156V30H188M240 38L256 30V38M188 30V62', '#143c50', 1.8) + line('M88 42L98 50L108 42L118 50L128 42M240 30L230 38L220 30L210 38L200 30', '#143c50', 0.8))
    e.add(path('M-5 182V152L92 148L104 160H222L232 148L325 152V182Z', e.v('#3a7a6a', '#123a40')))
    e.add(path('M160 120L250 152L160 184L70 152Z', e.v('#a8e070', '#4a9a4c')) + line('M70 152L160 120L250 152', '#eaffb8', 1.2) + path('M160 120L250 152L160 184L70 152Z', 'none', 'stroke="#fff" stroke-width="1.6" stroke-dasharray="5 4" transform="translate(16 15) scale(.9)"'))
    const tips: Pt[] = []
    e.tree(196, 146, 14, 5, '#3a3a24', 4, -90, 30, tips)
    e.add(tips.map(([x, y]) => circle(x, y, e.r(5, 9), e.rad([[0, '#d8f08a'], [1, '#3a8a48']], 0.4, 0.3, 0.7))).join(''))
    // 孩子畫的那座有溜滑梯的圖書館
    e.add(`<g opacity=".95" stroke="#fff" stroke-width="1.3" fill="none">${path('M116 148V112H152V148ZM112 112L134 96L156 112ZM128 148V134H140V148ZM121 118h7v7h-7zM140 118h7v7h-7zM152 114C168 118 164 142 184 150M152 119C162 124 160 146 178 152', 'none')}</g>`).glow(136, 124, 46, '#fff', 0.4)
    e.figure('dress', 162, 168, 17, '#143c50', '#fffbe0').add(rect(166, 156, 7, 5, '#fff'))
    e.add(path('M30 84q12 -5 20 1q7 -4 9 -1q-6 4 -12 4q-8 2 -17 -4z', '#fff')).motes(18, '#fffbe0').vignette(0.35, '#05303c')
  },
  // 展間裡的最後一個人類
  lasthuman: (e) => {
    e.sky([0, '#0c141e'], [0.6, '#2c4256'], [1, '#0a1018'])
    for (let i = 0; i < 9; i++) e.add(path(`M${i * 40 - 10} -5H${i * 40 + 6}V150H${i * 40 - 10}Z`, '#16222e') + line(`M${i * 40 + 6} -5V150`, '#4a6a84', 0.7))
    e.add(path(gearD(160, 74, 82, 20), '#1c2c3a', 'fill-rule="evenodd"') + path(gearD(160, 74, 82, 20), 'none', 'stroke="#4a6a84" stroke-width=".8"')).add(path('M122 -5H198L222 146H98Z', e.lin([[0, '#fff6d8', 0.75], [1, '#fff6d8', 0.05]])))
    e.add(path('M112 150V52Q112 20 160 20Q208 20 208 52V150Z', e.lin([[0, '#eaf8ff', 0.4], [0.2, '#eaf8ff', 0.05], [0.8, '#eaf8ff', 0.05], [1, '#eaf8ff', 0.35]], [0, 0, 1, 0]), 'stroke="#eaf8ff" stroke-width="1.4"') + line('M122 134V56Q122 38 136 32', '#fff', 2.4, 'opacity=".6"'))
    e.glow(160, 104, 52, '#ffe0a0', 0.75).add(path('M96 150H224L232 162H88Z', e.v('#5a7288', '#16222e')) + rect(136, 153, 48, 6, '#ffb45a') + line('M142 156H178', '#4a2a10', 1))
    // 坐著的人
    e.add(path('M160 98q8 0 7 9q-1 7 -7 7q-6 0 -7 -7q-1 -9 7 -9zM148 118Q160 110 172 118L178 138L190 143L188 150H132L130 143L142 138Z', '#2a1c1c') + path('M160 98q8 0 7 9l-2 -3q-6 1 -10 -2l-2 4q-1 -8 7 -8z', '#120a0a') + path('M147 120Q160 113 173 120L175 134H145Z', '#d8502a') + path('M146 122L138 140L160 144L182 140L174 122L170 134H150Z', '#a83a1e'))
    const watcher = (x: number, y: number, s: number, flip: number) => e.add(`<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">${path('M-22 0V-44Q-22 -56 -10 -58H14Q24 -56 24 -44V0ZM-6 -58V-66H8V-58ZM-20 -66V-92Q-18 -102 -4 -102H10Q24 -102 24 -90V-66Z', '#060b12')}${line('M14 -58Q24 -56 24 -44V0M10 -102Q24 -102 24 -90V-66', '#8ab4d0', 1.4)}${circle(17, -85, 5, '#ffb45a')}${line('M2 -102V-114', '#060b12', 2)}${circle(2, -115, 2.4, '#ff5a3a')}</g>`).glow(x + 17 * s * flip, y - 85 * s, 13 * s + 5, '#ffb45a', 0.9)
    watcher(48, 186, 1.05, 1); watcher(274, 186, 1.12, -1); watcher(94, 184, 0.62, 1); watcher(224, 184, 0.56, -1); watcher(14, 184, 0.66, 1); watcher(312, 184, 0.7, -1)
    e.motes(20, '#fff0c8', [100, 20, 220, 150]).vignette(0.6)
  },
  // 門只開到六點
  sunsetgate: (e) => {
    e.sky([0, '#3a2a4a'], [0.5, '#d86a3a'], [0.8, '#ffd07a'], [1, '#5a2a1a']).glow(160, 116, 130, '#fff2b8', 1).add(circle(160, 114, 23, '#fffbe0')).shafts(160, 114, 195, 345, 15, 200, '#fff0b0', 0.4)
    e.ridge([[96, 126], [130, 120], [160, 124], [200, 118], [226, 126]], 3, '#b85a34')
    const stone = (s: number) => e.lin([[0, '#ffb870'], [0.12, '#7a4a34'], [1, '#1a1018']], s > 0 ? [0, 0, 1, 0] : [1, 0, 0, 0])
    for (const s of [-1, 1]) {
      const X = (x: number) => 160 + s * x
      e.add(path(`M${X(38)} 150V-5H${X(170)}V182H${X(38)}Z`, stone(s)))
      let d = ''
      for (let y = 0; y < 14; y++) { d += `M${X(38)} ${y * 13}H${X(170)}`; for (let x = 0; x < 6; x++) d += `M${n(X(48 + x * 22 + (y % 2) * 11))} ${y * 13}v13` }
      e.add(line(d, '#120a10', 0.8, 'opacity=".55"'))
      e.add(path(`M${X(38)} 150V26L${X(18)} 34V162Z`, e.v('#4a2a24', '#160c10')) + line(`M${X(38)} 58L${X(18)} 63M${X(38)} 92L${X(18)} 97M${X(38)} 126L${X(18)} 132M${X(18)} 34V162`, '#ffcf80', 1.6))
      e.glow(X(62), 104, 24, '#ffa84a', 0.9).add(path(`M${X(62)} 96q5 6 0 11q-5 -5 0 -11z`, '#fff4c0') + rect(X(62) - 1.5, 107, 3, 13, '#2a1a14'))
    }
    e.add(path('M112 26Q160 -14 208 26V-5H112Z', '#2a1a1c') + circle(160, 20, 17, '#1a1014') + circle(160, 20, 15, '#fff0c8') + line('M160 20V31M160 20V8', '#3a1c10', 1.8) + circle(160, 20, 1.6, '#3a1c10'))
    for (let i = 0; i < 12; i++) e.add(circle(160 + Math.cos(i * 0.5236) * 12.6, 20 + Math.sin(i * 0.5236) * 12.6, 0.8, '#3a1c10'))
    e.add(path('M122 150L142 128H178L198 150L236 182H84Z', e.v('#ffd890', '#4a2418'))).figure('stand', 156, 148, 22, '#1a0c0c').figure('dress', 168, 149, 19, '#1a0c0c')
    e.add(path('M150 148L118 182H142L160 148ZM166 149L176 182H194L172 149Z', '#1a0c0c', 'opacity=".45"')).figure('cloak', 104, 180, 52, '#0c0608', '#ffb870').add(line('M118 180L122 108', '#0c0608', 2) + path('M122 108l-3 -12l3 -8l3 8z', '#ffcf80'))
    e.motes(26, '#ffe6a8').vignette(0.6, '#0c0408')
  },
  // 裝在香水瓶裡的工業城
  ironmint: (e) => {
    e.sky([0, '#0a2422'], [0.55, '#2a6a5c'], [1, '#0a1c1a']).glow(160, 96, 150, '#c8ffd8', 0.65)
    e.city(-4, 324, 160, 20, 54, '#12403a')
    for (const x of [22, 52, 268, 300]) { e.add(path(`M${x - 6} 160L${x - 4} 66H${x + 4}L${x + 6} 160Z`, '#0c2c28')); for (let i = 0; i < 4; i++) e.glow(x + i * 7, 58 - i * 12, 15 + i * 6, '#7ab8a4', 0.4, 10 + i * 4) }
    e.mist(150, 34, '#8fd8bc', 0.4)
    e.add(path('M100 164V66Q100 48 128 44H192Q220 48 220 66V164Q220 170 212 170H108Q100 170 100 164Z', e.lin([[0, '#eafff2', 0.55], [0.12, '#a8f0cc', 0.18], [0.85, '#a8f0cc', 0.12], [1, '#eafff2', 0.6]], [0, 0, 1, 0]), 'stroke="#eafff2" stroke-width="1.8"'))
    e.add(path('M104 122Q132 114 160 122T216 122V162Q216 166 210 166H110Q104 166 104 162Z', e.v('#7af0b0', '#12584a'), 'opacity=".75"')).glow(160, 116, 58, '#ffe0a0', 0.75)
    e.add(path('M116 156V116H128L140 106V116L152 106V116L164 106V116H172V156Z', '#0a2a28') + path('M174 156V74H182V156ZM188 156V86H196V156Z', '#0c3430') + path(Array.from({ length: 11 }, (_, i) => `M${120 + i * 4.6} ${130 + (i % 2) * 9}h2.6v4h-2.6z`).join(''), '#ffd98a'))
    for (let i = 0; i < 5; i++) e.glow(180 - i * 5, 70 - i * 3, 9 + i * 2, '#eafff2', 0.4)
    const leaf = (x: number, y: number, s: number, r: number) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${path('M0 0C10 -8 26 -8 36 0C26 8 10 8 0 0Z', e.lin([[0, '#c8ffb0'], [1, '#2a9a5a']], [0, 0, 1, 1]))}${line('M0 0H32M10 0L16 -4M10 0L16 4M20 0L25 -3.4M20 0L25 3.4', '#1a6a40', 0.8)}</g>`
    e.add(line('M144 156C140 134 150 116 144 92C142 80 146 72 148 66', '#3aa864', 2) + leaf(144, 118, 0.7, -28) + leaf(146, 112, 0.7, 206) + leaf(144, 94, 0.64, -34) + leaf(144, 90, 0.6, 214) + leaf(148, 70, 0.55, -48) + leaf(147, 68, 0.5, 232))
    e.add(rect(136, 32, 48, 13, e.lin([[0, '#5a4a20'], [0.4, '#ffe6a0'], [1, '#6a4a1a']], [0, 0, 1, 0])) + path('M140 32V16Q140 8 160 8Q180 8 180 16V32Z', e.lin([[0, '#0c2c28'], [0.35, '#4aa88c'], [1, '#081c1a']], [0, 0, 1, 0])) + line('M108 154V70Q108 58 120 53', '#fff', 3, 'opacity=".65"') + rect(178, 128, 30, 24, '#f6f0d8') + line('M183 136H203M183 141H203M187 146H199', '#12584a', 1.2))
    e.add(path('M-5 182V168H325V182Z', '#061412') + line('M-5 168H325', '#a8f0cc', 0.8)).figure('stand', 74, 176, 29, '#040e0c', '#c8ffd8').crowd(236, 322, 179, 14, '#040e0c', 0, 0.6).motes(26, '#d8ffe0').vignette(0.6)
  },
  // 只有他沒有哭
  noscent: (e) => {
    e.sky([0, '#1c1410'], [0.5, '#7a5a3c'], [0.82, '#e8c08a'], [1, '#3a281c']).glow(160, 84, 150, '#fff0cc', 0.7)
    e.city(-4, 118, 160, 50, 116, '#4a3426', '#ffe0a0', 0.12, 16).city(206, 324, 160, 50, 116, '#4a3426', '#ffe0a0', 0.12, 16).mist(136, 64, '#f0d0a0', 0.55)
    for (let i = 0; i < 5; i++) { const y = 22 + i * 17; e.add(line(`M-10 ${y}C60 ${y - 28} 110 ${y + 34} 170 ${y + 4}S270 ${y - 30} 330 ${y + 10}`, i % 2 ? '#8ff0d0' : '#ffd8b0', 11 - i, `opacity="${n(0.26 - i * 0.03)}"`)) }
    e.add(path('M138 58V38H146V32H174V38H182V58Q206 64 206 86V108H114V86Q114 64 138 58Z', e.lin([[0, '#fff', 0.5], [0.5, '#8ff0d0', 0.12], [1, '#fff', 0.4]], [0, 0, 1, 0]), 'stroke="#fff6e0" stroke-width="1.2" opacity=".5"'))
    for (const [y, h, c, gap] of [[156, 34, '#7a5a40', 0.4], [170, 46, '#3a281e', 0.44]] as const) e.crowd(-6, y < 160 ? 326 : 120, y, h, c, 0, gap)
    e.crowd(202, 330, 170, 46, '#3a281e', 0, 0.44)
    e.glow(160, 130, 58, '#c8fff0', 0.75)
    e.add(path('M160 84Q174 84 173 99Q172 111 160 112Q148 111 147 99Q146 84 160 84Z', '#f6e2c8') + path('M146 100Q143 80 160 80Q177 80 174 100Q170 90 162 92Q152 90 146 100Z', '#2a1a14') + path('M136 182Q134 128 152 118H168Q186 128 184 182Z', e.v('#3a9a88', '#0e3a38')) + path('M152 118L160 130L168 118', 'none', 'stroke="#eafff6" stroke-width="2"') + circle(154.5, 100, 1.3, '#2a1a14') + circle(165.5, 100, 1.3, '#2a1a14') + line('M156 107H164', '#a86a50', 1))
    e.crowd(-10, 118, 188, 60, '#120a08', 0, 0.5).crowd(214, 334, 188, 60, '#120a08', 0, 0.5)
    for (let i = 0; i < 16; i++) { const x = i < 8 ? i * 15 : 210 + (i - 8) * 15; e.add(path(`M${x} ${n(e.r(128, 146))}q1.6 3 0 4.6q-1.6 -1.6 0 -4.6z`, '#bff8ff')) }
    e.motes(18, '#d8fff0').vignette(0.58, '#0c0604')
  },
  // 圍城第一千夜
  siege: (e) => {
    e.sky([0, '#050a1c'], [0.5, '#163058'], [0.8, '#4a6a94'], [1, '#101c30']).stars(150, 100).glow(60, 36, 60, '#e8f0ff', 0.6).add(circle(60, 36, 13, '#f4f8ff') + circle(66, 33, 11.5, '#1a3058'))
    e.ridge([[-5, 106], [70, 94], [150, 108], [240, 98], [325, 108]], 5, '#13264a')
    for (let i = 0; i < 130; i++) { const [x, y] = [e.r(0, 230), 0]; const t = e.rnd(); const fy = 108 + t * 34 + y; e.add(circle(x, fy, 0.5 + t * 0.9, i % 3 ? '#ffb04a' : '#ffe6a0', 'opacity=".9"')); if (i % 9 === 0) e.glow(x, fy, 13, '#ff8a2a', 0.55).add(path(`M${n(x + 4)} ${n(fy + 2)}l5 -8l5 8z`, '#0a1428')) }
    e.mist(128, 34, '#e87a3a', 0.25).add(path('M-5 182V150H196L204 182Z', '#0a1428', 'opacity=".5"'))
    const wall = e.lin([[0, '#8a98b0'], [0.15, '#3c4a64'], [1, '#0c1424']], [0, 0, 1, 0])
    e.add(path('M196 182V84H186V66H198V74H208V66H220V74H230V66H242V74H252V66H264V74H274V66H286V74H296V66H308V74H325V182Z', wall))
    let d = ''
    for (let y = 0; y < 9; y++) { d += `M196 ${92 + y * 11}H325`; for (let x = 0; x < 6; x++) d += `M${204 + x * 22 + (y % 2) * 11} ${92 + y * 11}v11` }
    e.add(line(d, '#0a1220', 0.8, 'opacity=".6"') + path('M-5 182V152H200V160H232V172H325V182Z', '#060c18') + line('M-5 152H200V160H232V172', '#8a98b0', 0.9))
    e.glow(236, 48, 46, '#ffc25a', 1).add(rect(230, 56, 26, 3.4, '#1a1410') + rect(233, 59, 3, 11, '#1a1410') + rect(250, 59, 3, 11, '#1a1410') + rect(236, 46, 4, 10, '#fff4d8') + path('M238 36q5 6 0 10q-5 -4 0 -10z', '#fff0a0') + path('M243 53l11 -3l1.6 4.4l-11 2z', '#fffbe8'))
    e.figure('stand', 268, 70, 32, '#0a0f1a', '#ffd890', -1).add(line('M262 48L252 52', '#0a0f1a', 3)).figure('cloak', 306, 70, 27, '#0a0f1a', '#8a98b0').add(line('M314 70V28', '#0a0f1a', 1.6) + path('M314 28V46L292 41L296 35L290 30Z', '#b82a34'))
    e.glow(214, 116, 26, '#ffa84a', 0.9).add(path('M214 104q6 7 0 13q-6 -6 0 -13z', '#fff0b0') + rect(212.4, 117, 3.2, 15, '#1a1410')).add(line('M20 60Q90 6 150 30', '#ffc25a', 1, 'stroke-dasharray="1 5" opacity=".7"') + path('M150 26h12v8h-12z', '#fffbe8') + line('M150 26l6 5l6 -5', '#b82a34', 0.8)).vignette(0.58, '#02040c')
  },
  // 河要求恢復名譽
  riverzone: (e) => {
    e.sky([0, '#16283a'], [0.6, '#3f6478'], [1, '#0e1a26']).glow(236, 30, 150, '#ffd890', 0.55)
    const cells: [number, number][] = []
    for (let gy = -1; gy < 9; gy++) for (let gx = -5; gx < 6; gx++) cells.push([gx, gy])
    for (const [gx, gy] of cells) {
      const [x, y] = [160 + (gx * 2 + Math.abs(gy % 2)) * 20, 34 + gy * 20]
      const bend = 160 + Math.sin(gy * 0.8) * 52
      const dist = Math.abs(x - bend)
      const shade = mix('#ffd9a0', '#6a8a9a', Math.min(1, gy / 9 + 0.15))
      if (dist < 27) { e.add(path(`M${x} ${y}l20 -10l-20 -10l-20 10Z`, e.lin([[0, '#a8f4ff'], [1, '#1a8ab8']], [0, 0, 1, 1])) + line(`M${x - 9} ${y - 10}q4.5 -3 9 0t9 0`, '#f0ffff', 0.9)); continue }
      if (dist < 58) { e.add(iso(x, y, 20, 3, '#7ac86a', '#2f6a44', '#3f8a54')); if (e.rnd() < 0.75) e.add(circle(x + e.r(-3, 3), y - 18, 7.4, e.rad([[0, '#d8f08a'], [1, '#2f8a4a']], 0.4, 0.3, 0.7))); continue }
      const h = e.r(10, 32) + Math.min(36, dist * 0.2)
      e.add(iso(x, y, 18, h, shade, '#1c3248', mix('#4a6a80', '#ffc88a', e.r(0, 0.4))))
      let win = ''
      for (let k = 5; k < h - 3; k += 6) win += `M${n(x + 3)} ${n(y - k)}l3 -1.5v2.4l-3 1.5zM${n(x + 10)} ${n(y - k - 3.5)}l3 -1.5v2.4l-3 1.5z` + (e.rnd() < 0.4 ? `M${n(x - 9)} ${n(y - k - 4.4)}l3 1.5v2.4l-3 -1.5z` : '')
      e.add(path(win, '#ffe9a8'))
    }
    e.add(line('M250 74V6H208M250 14L268 6V14M214 6V38M60 92V28H104M60 36L44 28V36M98 28V56', '#ff9a3a', 2) + path('M208 38h12v7h-12zM92 56h12v7h-12z', '#ffcf6a'))
    e.glow(150, 96, 64, '#8ff4ff', 0.4).add(path('M136 88Q142 60 154 62Q168 64 168 90Q180 98 184 112Q152 122 122 110Q126 96 136 88Z', e.rad([[0, '#f0ffff', 0.95], [0.6, '#6adcf4', 0.85], [1, '#1a7ab0', 0.85]], 0.45, 0.25, 0.8)) + circle(149, 76, 1.8, '#0a3048') + circle(159, 76, 1.8, '#0a3048') + path('M165 84l20 -13l3 4l-19 15z', '#8fecff') + path('M181 56h18v18h-18z', '#fff', 'transform="rotate(8 190 65)"') + line('M185 62h11M185 66h11M185 70h7', '#1a7ab0', 1.1, 'transform="rotate(8 190 65)"'))
    e.motes(22, '#fff0c0').mist(8, 40, '#ffd8a0', 0.4).vignette(0.55, '#050c14')
  },
}
