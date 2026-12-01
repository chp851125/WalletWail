import type { DrawCtx } from './types.ts'
import { between, jitter, n, rect } from './util.ts'

const scaleText = (x: number) => String(Math.round(x * 1000) / 1000)

export function applyJanky(art: string, c: DrawCtx): string {
  const r = n(jitter(c.fine, 4))
  const dx = n(jitter(c.fine, 8))
  const dy = n(jitter(c.fine, 8))
  const sx = scaleText(between(c.fine, 0.92, 1.08))
  const sy = scaleText(between(c.fine, 0.92, 1.08))
  const misprint = rect(
    jitter(c.fine, 30), jitter(c.fine, 20),
    between(c.fine, 200, 300), between(c.fine, 100, 160),
    c.p.accent, 'opacity="0.3"',
  )
  return `<g transform="rotate(${r} 160 90) translate(${dx} ${dy}) scale(${sx} ${sy})">${art}</g>${misprint}`
}
