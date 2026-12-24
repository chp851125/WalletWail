// 太空、深海與機械題材的主視覺
import { blob, circle, line, mix, n, path, rect, type Epic } from './kit.ts'
import { crownAt } from './realms.ts'

type SceneFn = (e: Epic) => void

const nebula = (e: Epic, colors: string[], count = 12) => {
  for (let i = 0; i < count; i++) e.glow(e.r(0, 320), e.r(0, 170), e.r(40, 100), colors[i % colors.length], e.r(0.12, 0.35), e.r(20, 55))
  return e
}

function ringed(e: Epic, x: number, y: number, r: number, light: string, dark: string, ring: string, tilt = -18) {
  const half = (front: boolean) => `<g transform="translate(${x} ${y}) rotate(${tilt})">${[1.95, 1.75, 1.5].map((k, i) => path(`M${n(-r * k)} 0A${n(r * k)} ${n(r * k * 0.26)} 0 0 ${front ? 0 : 1} ${n(r * k)} 0`, 'none', `stroke="${mix(ring, dark, i * 0.25)}" stroke-width="${n(r * (0.12 - i * 0.03))}" opacity=".85"`)).join('')}</g>`
  e.add(half(false)).orb(x, y, r, light, dark)
  return e.add(half(true))
}

function hero(e: Epic, x: number, y: number, s: number, rot: number, light: string, dark: string, jet: string) {
  e.add(`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${path('M-40 0L-120 -3L-40 6Z', jet, 'opacity=".45"')}${path('M60 0L14 -7L-6 -30L-30 -36L-20 -8L-42 -5L-42 7L-20 9L-26 26L-8 20L16 7Z', dark)}${path('M60 0L14 -7L-6 -30L-30 -36L-18 -7L-42 -5L-42 0Z', light)}${path('M30 -2L12 -8L0 -6L8 -1Z', '#0a1020')}${line('M-42 -5L-18 -7L-30 -36M14 -7L-6 -30', '#fff', 0.8, 'opacity=".6"')}${rect(-46, -4, 5, 10, '#fff')}</g>`)
  const a = (rot * Math.PI) / 180
  return e.glow(x - Math.cos(a) * 46 * s, y - Math.sin(a) * 46 * s, 26 * s, jet, 1)
}

export const COSMOS: Record<string, SceneFn> = {
  // 以銀河為法庭，天秤兩端各放一顆行星
  starcourt: (e) => {
    e.sky([0, '#05061a'], [0.6, '#1c1a58'], [1, '#090a24'])
    nebula(e, ['#6a4cff', '#ff7ab0', '#2f7dff']).stars(170)
    for (let i = 0; i < 4; i++) for (let k = 0; k < 90; k++) { const t = k / 90; const a = i * 1.57 + t * 4.2; const d = 8 + t * 150; e.add(circle(160 + Math.cos(a) * d + e.r(-5, 5) * (1 + t), 70 + Math.sin(a) * d * 0.36 + e.r(-3, 3) * (1 + t), e.r(0.3, 1.1), t < 0.3 ? '#fff0c8' : '#b9a4ff', `opacity="${n(0.9 - t * 0.7)}"`)) }
    e.glow(160, 70, 100, '#ffe2a0', 0.8, 46).glow(160, 70, 34, '#fff', 0.9, 22)
    const gold = e.lin([[0, '#fff3c0'], [0.5, '#e0a040'], [1, '#6a3c18']], [0, 0, 1, 0])
    e.add(path('M157 40H163L166 146H154Z', gold) + path('M52 58Q106 40 160 42Q214 40 268 46L268 50Q214 46 160 48Q106 46 52 62Z', gold) + circle(160, 36, 7, gold) + path('M126 156Q130 144 154 142H166Q190 144 194 156Z', gold))
    e.add(line('M54 60L28 116M54 60L80 116M266 48L240 100M266 48L292 100', '#ffd98a', 0.8) + path('M22 116H86Q80 134 54 134Q28 134 22 116Z', gold) + path('M234 100H298Q292 118 266 118Q240 118 234 100Z', gold))
    ringed(e, 54, 101, 18, '#ffd0a0', '#7a2a4a', '#ffe6c0')
    e.orb(266, 84, 17, '#a8f0ff', '#143a7a').add(path(blob(260, 78, 6, 3) + blob(270, 90, 7, 3), '#e6ffff', 'opacity=".5"'))
    for (const [y, w, c] of [[170, 220, '#0b0a26'], [160, 130, '#14123a']] as const) e.add(path(`M${160 - w / 2} 182L${160 - w / 2 + 8} ${y - 4}H${160 + w / 2 - 8}L${160 + w / 2} 182Z`, c) + line(`M${160 - w / 2 + 8} ${y - 4}H${160 + w / 2 - 8}`, '#ffd98a', 0.9))
    e.figure('king', 160, 158, 26, '#070616', '#ffe2a0').crowd(-4, 324, 181, 15, '#04040f', 0, 0.5).vignette(0.6)
  },
  // 鯨骨撐起的海底城市
  whalefall: (e) => {
    e.sky([0, '#7fe0d8'], [0.22, '#1f8a9c'], [0.6, '#0a3658'], [1, '#030c1e']).shafts(200, -40, 50, 130, 16, 250, '#d8fff6', 0.55)
    e.city(-4, 324, 182, 14, 40, '#0a2a46', '#6fd8cc', 0.22, 9).mist(158, 50, '#1d6d84', 0.5)
    const body = e.lin([[0, '#4f9fae'], [0.4, '#1b4f6c'], [1, '#04162c']])
    e.add(path('M18 84C26 48 84 30 146 36C196 40 232 58 262 70C276 60 292 44 312 40C308 56 296 70 284 78C298 84 308 98 308 112C292 108 274 96 262 86C226 104 176 122 118 120C62 118 22 108 18 84Z', body))
    e.add(path('M18 84C30 96 66 100 104 96C88 112 60 116 44 110C28 104 20 96 18 84Z', e.v('#a8dcd8', '#2a6a80')))
    for (let i = 0; i < 9; i++) e.add(line(`M${22 + i * 2} ${88 + i * 2.2}Q${58 + i * 4} ${98 + i * 1.6} ${100 - i * 3} ${98 + i * 1.8}`, '#0b3450', 0.7))
    e.add(path('M118 112C124 134 112 150 96 156C98 140 98 126 102 112Z', e.v('#1b4f6c', '#051a30')) + circle(62, 82, 2.6, '#021018') + circle(61.4, 81.2, 0.8, '#fff') + line('M56 77Q62 74 69 79', '#0b3450', 1))
    e.add(line('M40 58C86 34 150 34 200 48C224 54 244 62 262 70', '#c8fff4', 1.2, 'opacity=".8"'))
    for (let i = 0; i < 8; i++) e.add(path(`M${146 + i * 13} ${54 + i * 2.4}Q${152 + i * 13} ${80 + i} ${142 + i * 13} ${108 - i * 2.6}`, 'none', 'stroke="#9ff0e2" stroke-width="1.6" opacity=".32"'))
    for (let i = 0; i < 38; i++) { const [x, y] = [e.r(132, 246), e.r(60, 98)]; e.add(rect(x, y, 1.4, 1.8, '#ffe6a0', `opacity="${n(e.r(0.4, 1))}"`)) }
    e.glow(190, 80, 50, '#ffd98a', 0.35, 22)
    e.add(path(`${blob(56, 140, 9, 4.5)}M52 136h6v-4h-4zM64 140l6 -4v8z`, '#e8a23c') + circle(50, 140, 1.7, '#fffbe0')).shafts(50, 140, 172, 200, 3, 60, '#fff6c0', 0.7)
    e.add(path(Array.from({ length: 34 }, () => { const [x, y] = [e.r(232, 306), e.r(124, 152)]; return `M${n(x)} ${n(y)}q3 -2 6 0l2 -1.4v2.8l-2 -1.4q-3 2 -6 0z` }).join(''), '#bff5ea', 'opacity=".75"'))
    e.motes(40, '#d8fff6', [0, 0, 320, 180], 1.1).vignette(0.6, '#010814')
  },
  // 雨林裡醒來的巨型機兵與牠的將軍
  mechdawn: (e) => {
    e.sky([0, '#0a1710'], [0.5, '#2c5a3c'], [0.8, '#a8d48a'], [1, '#14301c']).glow(190, 100, 140, '#eaffb0', 0.8).shafts(214, -10, 62, 132, 12, 230, '#f4ffd0', 0.4)
    for (let i = 0; i < 9; i++) e.add(rect(i * 38 + e.r(-8, 8), 0, e.r(5, 13), 170, '#183c28', 'opacity=".45"'))
    e.mist(120, 70, '#cdeea0', 0.5)
    const [lit, mid] = [e.lin([[0, '#c3d49a'], [1, '#3e5a3e']], [1, 0, 0, 1]), e.v('#4a6a48', '#0e2016')]
    e.add(path('M92 180L98 130L116 118H146L150 180ZM176 180L172 118H206L226 132L232 180Z', mid) + path('M104 150L142 146L146 180H98ZM182 146L220 150L228 180H180Z', lit))
    e.add(path('M110 62L142 48H186L216 62L210 118L186 130H138L114 118Z', mid) + path('M120 66L146 56H182L206 66L200 96L163 108L126 96Z', lit) + path('M148 78H178L172 98H154Z', '#0c1a12'))
    e.add(path('M112 64L78 58L58 74L62 98L92 100L110 88ZM214 64L248 58L268 74L264 98L234 100L216 88Z', lit) + path('M62 98L92 100L88 146L70 150L56 142ZM264 98L234 100L240 146L256 150L270 142Z', mid) + path('M54 142L74 150L92 146L90 168L62 170ZM272 142L252 150L236 146L236 168L264 170Z', lit))
    e.add(path('M144 48L148 24L163 16L180 24L184 48L164 56Z', mid) + path('M148 30L163 20L178 30L174 44H152Z', lit) + rect(150, 31, 27, 5, '#0a120c') + line('M182 26L196 2M146 26L138 8', '#22402c', 2))
    e.glow(170, 33.5, 22, '#d8ff4a', 1).add(circle(170, 33.5, 2.8, '#fbffd8')).glow(163, 88, 22, '#d8ff4a', 0.85).add(rect(158, 84, 10, 8, '#f4ffb0'))
    e.add(line('M126 66L146 56H182L206 66M78 58L58 74M248 58L268 74M148 30L163 20L178 30', '#f4ffd0', 1, 'opacity=".8"') + line('M132 80L140 92M196 78L188 94M70 74L66 92M256 74L260 92', '#22402c', 1.2))
    e.add(path('M58 74q10 14 6 30q-6 -14 -14 -16zM216 62q14 10 8 34q-6 -18 -16 -22zM120 118q4 14 -4 26q0 -14 -6 -20z', '#3f7a3a') + line('M96 58Q100 84 92 98M232 60Q226 82 236 98M140 130Q144 148 138 162', '#5fa04a', 1.4))
    for (const [x, y] of [[88, 58], [104, 62], [228, 60], [146, 52]]) e.add([0, 1, 2, 3, 4].map((i) => circle(x + Math.cos(i * 1.26) * 2, y + Math.sin(i * 1.26) * 2, 1.4, '#fff4f8')).join('') + circle(x, y, 1, '#ffc23a'))
    e.mist(158, 34, '#dff5b0', 0.5).ridge([[-5, 168], [100, 172], [200, 170], [325, 164]], 3, '#08130c').figure('stand', 160, 174, 24, '#050c07', '#f4ffc0').streaks(90, '#eaffd8', -3, 11, 0.28).motes(20, '#eaff9a').vignette(0.62, '#020a05')
  },
  // 訊號斷掉的那一刻
  ninthfleet: (e) => {
    e.sky([0, '#070812'], [0.55, '#2c1c2c'], [1, '#0a0810'])
    nebula(e, ['#ff6a2a', '#7a3a5a', '#ffae5a'], 10).stars(130)
    e.orb(282, 172, 104, '#d98a5a', '#1c0c16', 0.2, 0.2).glow(212, 74, 86, '#ff8a2a', 0.95).glow(212, 74, 34, '#fff4d0', 1).shafts(212, 74, 0, 360, 24, 120, '#ffc47a', 0.55)
    e.warship(196, 78, 0.62, '#6a5660', '#1a1218', '#ffb45a', -1, 9)
    for (let i = 0; i < 34; i++) { const a = e.r(0, 6.28); const d = e.r(18, 84); const [x, y, s] = [212 + Math.cos(a) * d, 74 + Math.sin(a) * d * 0.7, e.r(0.6, 2.8)]; e.add(path(`M${n(x)} ${n(y)}l${n(s * 2)} ${n(s)}l${n(-s)} ${n(s * 1.6)}l${n(-s * 1.6)} ${n(-s)}Z`, i % 3 ? '#1a1218' : '#ffc47a')) }
    e.warship(58, 40, 0.36, '#5a566a', '#16141e', '#8fd0ff', 1, -4).warship(116, 26, 0.24, '#4a4658', '#16141e', '#8fd0ff', 1, -3).warship(270, 30, 0.2, '#4a4658', '#16141e', '#ffb45a', -1, 4)
    e.add(line('M88 38L196 70M132 25L204 66M20 60L180 78', '#9ae0ff', 0.8, 'opacity=".85"') + line('M250 32L150 46', '#ff7a5a', 0.8, 'opacity=".85"'))
    hero(e, 112, 128, 1.05, -22, '#c9ccd8', '#3a3a4c', '#ffa24a')
    hero(e, 36, 118, 0.42, -20, '#9a9cac', '#2c2c3a', '#ffa24a')
    hero(e, 214, 150, 0.36, -26, '#9a9cac', '#2c2c3a', '#ffa24a')
    e.motes(22, '#ffc47a').vignette(0.62)
  },
  // 指揮艦橋：一封遲到三年的信
  lastwire: (e) => {
    e.sky([0, '#070820'], [0.6, '#2a2468'], [1, '#0b0a22'])
    nebula(e, ['#ff8fc0', '#5a4cff'], 9).stars(150)
    ringed(e, 226, 66, 32, '#ffc4d8', '#3a1a5a', '#ffd8e8', 14)
    for (const [x, y, s] of [[70, 62, 0.3], [108, 44, 0.22], [48, 92, 0.38], [128, 78, 0.26], [96, 104, 0.3], [172, 104, 0.24], [150, 36, 0.16]]) e.warship(x, y, s, '#8a80b8', '#1c1840', '#a8e0ff', 1, -5)
    e.add(path('M160 -4L156 118H164Z', '#fff', 'opacity=".75"')).glow(160, 60, 15, '#ffb0d0', 0.8, 90).glow(160, 118, 60, '#ffc4dc', 1, 30)
    const steel = e.v('#2b2850', '#0a0918')
    e.add(path('M-5 -5H325V14L236 8H84L-5 14ZM-5 -5L22 -5L62 128L-5 150ZM325 -5L298 -5L258 128L325 150ZM102 -5H110L124 124H116ZM210 -5H218L204 124H196Z', '#0d0c1e') + line('M22 -5L62 128M298 -5L258 128M110 -5L124 124M210 -5L196 124', '#7f74d0', 0.8))
    e.add(path('M-5 182V148L62 124H258L325 148V182Z', steel) + line('M-5 148L62 124H258L325 148', '#ffb0d0', 1))
    e.add(path('M140 126H180L188 140H132Z', '#15132c') + `<ellipse cx="160" cy="124" rx="16" ry="4" fill="#ffd8e8"/>` + path('M148 100H172V115H148Z', '#fff6fa') + line('M148 100L160 109L172 100', '#d0507a', 1) + circle(160, 109, 2.2, '#d0507a'))
    for (const [x, y] of [[34, 160], [82, 148], [238, 148], [286, 160]]) e.add(path(`M${x - 18} ${y + 22}L${x - 14} ${y}H${x + 14}L${x + 18} ${y + 22}Z`, '#0a0918') + rect(x - 11, y - 2, 22, 7, '#7fd8ff', 'opacity=".75"')).glow(x, y + 1, 20, '#7fd8ff', 0.5).figure('stand', x, y + 22, 25, '#050510', '#8f84e0')
    e.figure('king', 160, 178, 48, '#050510', '#ffb0d0').motes(16, '#ffd8e8').vignette(0.55)
  },
  // 恆星被關掉以後
  blacksun: (e) => {
    e.sky([0, '#0a0402'], [0.5, '#5a1e08'], [0.8, '#ff8a1c'], [1, '#2a0c04']).stars(60, 60).glow(160, 70, 170, '#ff9a2a', 0.9).shafts(160, 70, 0, 360, 46, 210, '#ffe0a0', 0.6)
    e.glow(160, 70, 66, '#fff4d0', 1).add(circle(160, 70, 43, '#fffbe8') + circle(160, 70, 41.5, '#060302')).glow(194, 44, 20, '#fff', 1)
    e.warship(62, 48, 0.4, '#3a1608', '#120604', '#ffd08a', 1, 3).warship(262, 40, 0.34, '#3a1608', '#120604', '#ffd08a', -1, -3).warship(268, 92, 0.24, '#3a1608', '#120604', '#ffd08a', -1, 2)
    e.ridge([[-5, 132], [70, 126], [160, 130], [250, 126], [325, 132]], 3, e.v('#c4541a', '#2a0c04')).mist(134, 26, '#ffb04a', 0.6)
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const [x, h] = [160 + s * (54 + i * 32), 48 + i * 17]; e.add(path(`M${x - 5 - i} 182L${x - 3 - i * 0.6} ${152 - h}L${x} ${146 - h}L${x + 3 + i * 0.6} ${152 - h}L${x + 5 + i} 182Z`, e.lin([[0, '#ffa03a'], [0.3, '#4a1808'], [1, '#0c0402']], s > 0 ? [0, 0, 1, 0] : [1, 0, 0, 0]))) }
    e.add(`<ellipse cx="160" cy="166" rx="66" ry="12" fill="#0c0402"/><ellipse cx="160" cy="163" rx="64" ry="10" fill="${e.v('#8a3a12', '#2a0e06')}"/>`).glow(160, 162, 34, '#ffd08a', 0.8, 9).add(rect(151, 158, 18, 6, '#fff4d8'))
    ;['king', 'robe', 'cloak', 'stand', 'dress', 'king'].forEach((k, i) => e.figure(k as 'king', 94 + i * 26.5, i > 0 && i < 5 ? 160 : 174, i > 0 && i < 5 ? 26 : 34, '#080302', '#ffb45a', i > 2 ? -1 : 1))
    e.motes(20, '#ffd08a').vignette(0.62)
  },
  // 九千九百九十九萬座王座
  billionthrones: (e) => {
    e.sky([0, '#0c0826'], [0.5, '#5a1e70'], [0.78, '#ff6a9a'], [1, '#2a0c3a']).stars(120, 100).glow(160, 92, 140, '#ffd07a', 0.85)
    ringed(e, 160, 54, 38, '#ffe6a8', '#7a2a6a', '#fff0c0', -10)
    e.add(crownAt(160, 14, 0.8, e.v('#fff4c0', '#e0923a')))
    for (const [x, y, r, a, b] of [[40, 38, 11, '#a8f0ff', '#1a3a7a'], [84, 22, 6, '#ffb0b0', '#6a1a4a'], [280, 34, 13, '#ffc88a', '#6a2a3a'], [238, 20, 6, '#c0ffd8', '#1a5a5a'], [306, 78, 7, '#d8b0ff', '#3a1a6a'], [14, 84, 8, '#ffe08a', '#7a3a1a']] as const) e.orb(x, y, r, a, b).add(crownAt(x, y - r - 4, r * 0.034, '#ffe6a8'))
    for (let row = 0; row < 7; row++) {
      const t = row / 6
      const [y, s] = [104 + t * t * 78, 0.16 + t * t * 0.86]
      const c = mix('#ff9ab0', '#12061e', 0.2 + t * 0.78)
      const count = Math.round(34 - t * 27)
      for (let i = 0; i < count; i++) {
        const x = 160 + (i - (count - 1) / 2) * 60 * s + (row % 2) * 12 * s
        e.add(`<g transform="translate(${n(x)} ${n(y)}) scale(${Math.round(s * 100) / 100})">${path('M-16 6V-34L-10 -46L0 -38L10 -46L16 -34V6ZM-20 -12H-14V6H-20ZM14 -12H20V6H14Z', c)}${path('M-6 -12Q-8 -26 0 -27Q8 -26 6 -12L11 4H-11Z', mix(c, '#000', 0.45))}${circle(0, -31, 4, mix(c, '#000', 0.45))}${path('M-5 -34L-6 -41L-2 -37L0 -42L2 -37L6 -41L5 -34Z', '#ffd77a')}</g>`)
      }
      if (row < 5) e.mist(y + 2, 12, '#ff9ab8', 0.3)
    }
    e.motes(26, '#ffe6a8').vignette(0.6, '#060210')
  },
  // 海底合唱團
  dirge: (e) => {
    e.sky([0, '#0e4a6a'], [0.45, '#0a2448'], [1, '#02060f']).shafts(90, -20, 50, 110, 8, 200, '#9ae8ff', 0.35)
    for (let i = 0; i < 9; i++) {
      const [rx, ry] = [20 + i * 17, 14 + i * 12]
      e.add(`<ellipse cx="196" cy="78" rx="${rx}" ry="${ry}" fill="none" stroke="#7fe8ff" stroke-width="${n(1.3 - i * 0.1)}" opacity="${n(0.6 - i * 0.05)}"/>`)
    }
    e.glow(196, 66, 100, '#8ff4ff', 0.7).glow(196, 58, 46, '#ff9ae0', 0.7)
    for (let i = 0; i < 17; i++) { const x = 156 + i * 5; const l = e.r(56, 112); e.add(line(`M${x} 78C${n(x + e.r(-16, 16))} ${n(78 + l * 0.35)} ${n(x + e.r(-20, 20))} ${n(78 + l * 0.7)} ${n(x + e.r(-20, 20))} ${n(78 + l)}`, i % 3 ? '#8fe8ff' : '#ffb0e8', i % 3 ? 0.8 : 2.2, `opacity="${n(e.r(0.4, 0.9))}"`)) }
    e.add(path('M140 78C136 34 164 12 196 12C228 12 256 34 252 78C246 86 238 74 231 80C224 87 217 75 210 81C203 87 196 75 189 81C182 87 175 75 168 80C161 86 148 86 140 78Z', e.rad([[0, '#fff', 0.95], [0.35, '#a0f0ff', 0.8], [0.8, '#4a7ae0', 0.65], [1, '#c89aff', 0.95]], 0.5, 0.35, 0.65)))
    for (let i = -3; i <= 3; i++) e.add(line(`M196 14Q${196 + i * 13} 36 ${196 + i * 15} 76`, '#fff', 0.7, 'opacity=".4"'))
    for (const [x, y, s] of [[60, 60, 0.3], [286, 116, 0.34], [106, 32, 0.18], [30, 104, 0.2]]) e.add(`<g transform="translate(${x} ${y}) scale(${s})" opacity=".8">${path('M-36 0Q-34 -44 0 -44Q34 -44 36 0Q18 8 0 0Q-18 8 -36 0Z', '#9ae8ff')}${line('M-20 4Q-28 30 -16 56M0 4Q8 34 -4 62M20 4Q28 30 18 58', '#9ae8ff', 3)}</g>`).glow(x, y - 6, 40 * s, '#9ae8ff', 0.7)
    e.ridge([[-5, 142], [50, 150], [110, 160], [190, 168], [325, 156]], 5, e.v('#0a2038', '#02060f'))
    e.add(path('M20 150V112Q20 96 32 94Q44 96 44 112V152ZM52 154V122Q52 110 62 108Q72 110 72 122V158Z', '#07182c') + path('M26 150V114Q26 102 32 101Q38 102 38 114V150Z', '#0e3450'))
    const suit = '#050d1a'
    e.add(path('M94 166V146Q90 134 98 130Q96 118 108 118Q120 118 118 130Q126 134 122 146V166H112L108 152L104 166Z', suit) + circle(108, 124, 8.5, '#1c3a54') + circle(109.5, 124, 5.4, e.rad([[0, '#fff'], [1, '#4ac0e8']])) + path('M120 138L138 130L139 134L122 145Z', suit) + path('M137 125L148 121L150 133L139 136Z', '#e8a23c') + circle(143.5, 128.5, 2.2, '#050d1a') + line('M106 118Q86 60 98 -4', '#1c3a54', 1.4)).glow(110, 124, 20, '#8ff0ff', 0.8)
    e.add(path('M124 104v-13l9 -2v13M124 104a2.6 2 0 1 1 -.1 -1M133 102a2.6 2 0 1 1 -.1 -1M74 86v-11M74 86a2.6 2 0 1 1 -.1 -1', '#c8f8ff', 'stroke="#c8f8ff" stroke-width=".8" opacity=".85"')).motes(44, '#b8f4ff', [0, 0, 320, 180], 1).vignette(0.65, '#00030a')
  },
}
