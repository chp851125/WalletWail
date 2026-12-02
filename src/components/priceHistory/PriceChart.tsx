import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Meta } from '../../data/types.ts'
import { formatDate, formatMoney, formatMoneyShort } from '../../lib/format.ts'
import { makeScale, nearestIndex, stepPath, xTicks, type Padding } from '../../store/chartMath.ts'
import { sourceLabel, type History } from '../../store/history.ts'

const W = 640
const H = 210
const PAD: Padding = { top: 22, right: 18, bottom: 24, left: 48 }
const MIN_BAND_LABEL = 28

export interface Band {
  zh: string
  startDay: number
  endDay: number
  scale: string
}

interface Props {
  history: History
  basePrice: number
  startDay: number
  lowestPrice: number
  lowestDiscount: number
  bands: Band[]
  marks: { day: number; price: number }[]
  meta: Meta
}

const anchorFor = (x: number) => (x > W - 120 ? 'end' : x < PAD.left + 80 ? 'start' : 'middle')

export function PriceChart(p: Props) {
  const { history: h, startDay, meta } = p
  const [active, setActive] = useState<number | null>(null)
  const scale = useMemo(
    () => makeScale({
      fromDay: h.fromDay, toDay: h.toDay, basePrice: p.basePrice,
      width: W, height: H, padding: PAD,
    }),
    [h.fromDay, h.toDay, p.basePrice],
  )
  const path = useMemo(() => stepPath(h.days, h.prices, scale), [h, scale])
  const ticks = useMemo(() => xTicks(h.fromDay, h.toDay), [h.fromDay, h.toDay])
  const bottom = PAD.top + scale.innerH
  const showLow = p.lowestDiscount > 0
  const showSplit = h.fromDay < startDay && h.toDay >= startDay

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width === 0) return
    setActive(nearestIndex(h.days, ((e.clientX - rect.left) / rect.width) * W, scale))
  }
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const dir = e.key === 'ArrowLeft' ? -1 : 1
    setActive((cur) => Math.min(h.days.length - 1, Math.max(0, (cur ?? h.days.length - 1) + dir)))
  }

  const tip = active !== null ? active : null
  const tipDay = tip !== null ? h.days[tip] : 0
  const tipX = tip !== null ? scale.x(tipDay) : 0
  const label = `價格歷史圖，${formatDate(h.fromDay)} 至 ${formatDate(h.toDay)}，歷史低價 ${formatMoney(p.lowestPrice)}`

  return (
    <div className="ph-chart">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={label}
        tabIndex={0}
        data-no-shortcut
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
        onFocus={() => setActive((cur) => cur ?? h.days.length - 1)}
        onBlur={() => setActive(null)}
      >
        {scale.niceTicks.map((v) => (
          <g key={v}>
            <line className="ph-grid" x1={PAD.left} x2={W - PAD.right} y1={scale.y(v)} y2={scale.y(v)} />
            <text className="ph-axis" x={PAD.left - 6} y={scale.y(v) + 3} textAnchor="end">
              {formatMoneyShort(v)}
            </text>
          </g>
        ))}

        {p.bands.map((b, i) => {
          const x1 = scale.x(b.startDay)
          const x2 = scale.x(b.endDay + 1 > h.toDay ? h.toDay : b.endDay + 1)
          const w = Math.max(1.5, x2 - x1)
          return (
            <g key={`${b.zh}-${i}`}>
              <rect className="ph-band" x={x1} y={PAD.top} width={w} height={scale.innerH} />
              {w >= MIN_BAND_LABEL && (
                <text className="ph-band-label" x={x1 + w / 2} y={PAD.top + 10} textAnchor="middle">
                  {b.zh}
                </text>
              )}
            </g>
          )
        })}

        {showSplit && (
          <g>
            <line className="ph-split" x1={scale.x(startDay)} x2={scale.x(startDay)} y1={PAD.top} y2={bottom} />
            <text className="ph-axis" x={scale.x(startDay) - 4} y={bottom - 4} textAnchor="end">開局前</text>
            <text className="ph-axis" x={scale.x(startDay) + 4} y={bottom - 4}>局內</text>
          </g>
        )}

        {h.days.length > 0 && <path className="ph-line" d={path} />}

        {showLow && (
          <g>
            <line className="ph-low" x1={PAD.left} x2={W - PAD.right} y1={scale.y(p.lowestPrice)} y2={scale.y(p.lowestPrice)} />
            <text className="ph-low-label" x={W - PAD.right} y={scale.y(p.lowestPrice) - 4} textAnchor="end">
              歷史低價 {formatMoney(p.lowestPrice)}
            </text>
          </g>
        )}

        {p.marks.map((m) => {
          const x = scale.x(m.day)
          return (
            <g key={m.day}>
              <line className="ph-mark-line" x1={x} x2={x} y1={PAD.top} y2={bottom} />
              <circle className="ph-mark" cx={x} cy={scale.y(m.price)} r={4} />
              <text className="ph-mark-label" x={x} y={PAD.top - 8} textAnchor={anchorFor(x)}>
                你在這裡購買 {formatMoney(m.price)}
              </text>
            </g>
          )
        })}

        <line className="ph-today" x1={scale.x(h.toDay)} x2={scale.x(h.toDay)} y1={PAD.top} y2={bottom} />
        <text className="ph-today-label" x={scale.x(h.toDay) - 4} y={PAD.top + 10} textAnchor="end">今天</text>

        {ticks.map((t) => (
          <text key={t.day} className="ph-axis" x={scale.x(t.day)} y={H - 6} textAnchor="middle">
            {t.label}
          </text>
        ))}

        {tip !== null && (
          <g pointerEvents="none">
            <line className="ph-cursor" x1={tipX} x2={tipX} y1={PAD.top} y2={bottom} />
            <circle className="ph-cursor-dot" cx={tipX} cy={scale.y(h.prices[tip])} r={3.5} />
          </g>
        )}
      </svg>

      {tip !== null && (
        <div
          className={`ph-tip${tipX > W * 0.6 ? ' ph-tip-left' : ''}`}
          style={{ left: `${(tipX / W) * 100}%` }}
          aria-hidden="true"
        >
          <strong>{formatDate(tipDay)}</strong>
          <span className="muted">
            {tipDay >= startDay ? `第 ${tipDay - startDay + 1} 天` : `開局前 ${startDay - tipDay} 天`}
          </span>
          <span>{formatMoney(h.prices[tip])}</span>
          <span>{h.discounts[tip] > 0 ? `-${h.discounts[tip]}%` : '原價'}</span>
          {h.discounts[tip] > 0 && (
            <span className="muted">{sourceLabel(h.sources[tip], h.eventIds[tip], meta)}</span>
          )}
        </div>
      )}
    </div>
  )
}
