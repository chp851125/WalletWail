import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useElementWidth } from '../../app/useElementWidth.ts'
import { formatDate, formatMoney, formatMoneyShort } from '../../lib/format.ts'
import { dayNumberTicks, makeScale, type Padding } from '../../store/chartMath.ts'
import type { SpendingDay } from '../../store/statsPage.ts'

const H = 220
const PAD: Padding = { top: 12, right: 28, bottom: 24, left: 48 }
const MAX_BAR = 24

export function SpendingChart({ series }: { series: SpendingDay[] }) {
  const [active, setActive] = useState<number | null>(null)
  const [box, width] = useElementWidth<HTMLDivElement>()
  const count = series.length
  const top = Math.max(1, ...series.map((d) => Math.max(d.bought, d.cumulative)))
  const scale = makeScale({
    fromDay: 0, toDay: 1, basePrice: top, width, height: H, padding: PAD,
  })
  const slot = scale.innerW / count
  const barW = Math.max(1, Math.min(MAX_BAR, slot * 0.7))
  const x = (i: number) => PAD.left + slot * (i + 0.5)
  const bottom = PAD.top + scale.innerH
  const line = series.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i)} ${scale.y(d.cumulative)}`).join('')
  const clamp = (i: number) => Math.min(count - 1, Math.max(0, i))

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width === 0) return
    const px = ((e.clientX - rect.left) / rect.width) * width
    setActive(clamp(Math.floor((px - PAD.left) / slot)))
  }
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const dir = e.key === 'ArrowLeft' ? -1 : 1
    setActive((cur) => clamp((cur ?? count - 1) + dir))
  }
  const tip = active === null ? null : clamp(active)

  return (
    <>
      <div className="spend-chart" ref={box}>
        <svg
          viewBox={`0 0 ${width} ${H}`}
          role="img"
          aria-label={`花費走勢圖，共 ${count} 天，目前累計淨花費 ${formatMoney(series[count - 1].cumulative)}`}
          tabIndex={0}
          data-no-shortcut
          onPointerMove={move}
          onPointerDown={move}
          onPointerLeave={() => setActive(null)}
          onKeyDown={onKey}
          onFocus={() => setActive((cur) => cur ?? count - 1)}
          onBlur={() => setActive(null)}
        >
          {scale.niceTicks.map((v) => (
            <g key={v}>
              <line className="spend-grid" x1={PAD.left} x2={width - PAD.right} y1={scale.y(v)} y2={scale.y(v)} />
              <text className="spend-axis" x={PAD.left - 6} y={scale.y(v) + 3} textAnchor="end">
                {formatMoneyShort(v)}
              </text>
            </g>
          ))}
          {tip !== null && (
            <rect className="spend-cursor" x={x(tip) - slot / 2} y={PAD.top} width={slot} height={scale.innerH} />
          )}
          {series.map((d, i) => d.bought > 0 && (
            <rect
              key={d.day} className="spend-bar" x={x(i) - barW / 2} y={scale.y(d.bought)}
              width={barW} height={bottom - scale.y(d.bought)}
            />
          ))}
          <path className="spend-line" d={line} />
          {(count === 1 || tip !== null) && (
            <circle className="spend-dot" cx={x(tip ?? 0)} cy={scale.y(series[tip ?? 0].cumulative)} r={3.5} />
          )}
          {dayNumberTicks(count, width < 480 ? 5 : 8).map((n) => (
            <text key={n} className="spend-axis" x={x(n - 1)} y={H - 6} textAnchor="middle">
              第 {n} 天
            </text>
          ))}
        </svg>
        {tip !== null && (
          <div
            className={`spend-tip${x(tip) > width * 0.5 ? ' spend-tip-left' : ''}`}
            style={{ left: `${(x(tip) / width) * 100}%` }}
            aria-hidden="true"
          >
            <strong>第 {tip + 1} 天（{formatDate(series[tip].day)}）</strong>
            <span>購買 {formatMoney(series[tip].bought)}</span>
            <span>退款 {formatMoney(series[tip].refunded)}</span>
            <span>累計淨花費 {formatMoney(series[tip].cumulative)}</span>
          </div>
        )}
      </div>
      <p className="spend-legend">
        <span className="spend-key-bar" aria-hidden="true" />當天購買
        <span className="spend-key-line" aria-hidden="true" />累計淨花費
      </p>
    </>
  )
}
