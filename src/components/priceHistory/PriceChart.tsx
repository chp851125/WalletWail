import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useElementWidth } from '../../app/useElementWidth.ts'
import type { Meta } from '../../data/types.ts'
import { formatDate, formatMoney, formatMoneyShort } from '../../lib/format.ts'
import {
  eventNamesOn, makeScale, markAnchor, nearestIndex, stepPath, textWidth, xTicks, type Padding,
} from '../../store/chartMath.ts'
import { sourceLabel, type History } from '../../store/history.ts'
import { ChartLabel } from './ChartLabel.tsx'

const H = 240
const PAD: Padding = { top: 30, right: 28, bottom: 24, left: 48 }
const MIN_BAND_LABEL = 40
const MIN_IN_RUN_SPACE = 60
// 放在原價水平線下方，避免和價格線重疊
const BAND_LABEL_Y = PAD.top + 24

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

export function PriceChart(p: Props) {
  const { history: h, startDay, meta } = p
  const [active, setActive] = useState<number | null>(null)
  const [box, W] = useElementWidth<HTMLDivElement>()
  const scale = useMemo(
    () => makeScale({
      fromDay: h.fromDay, toDay: h.toDay, basePrice: p.basePrice,
      width: W, height: H, padding: PAD,
    }),
    [h.fromDay, h.toDay, p.basePrice, W],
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
  const tipEvents = tip !== null ? eventNamesOn(p.bands, tipDay) : []
  const splitX = scale.x(startDay)
  const todayX = scale.x(h.toDay)
  const lowY = scale.y(p.lowestPrice)
  const bandBoxes = p.bands.map((b, i) => {
    const x = scale.x(b.startDay)
    const w = Math.max(1.5, scale.x(Math.min(b.endDay + 1, h.toDay)) - x)
    return { key: `${b.zh}-${i}`, zh: b.zh, x, w }
  })
  const label = `價格歷史圖，${formatDate(h.fromDay)} 至 ${formatDate(h.toDay)}，歷史低價 ${formatMoney(p.lowestPrice)}`

  return (
    <>
      <div className="ph-chart" ref={box}>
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

          {bandBoxes.map((b) => (
            <rect key={b.key} className="ph-band" x={b.x} y={PAD.top} width={b.w} height={scale.innerH} />
          ))}

          {showSplit && <line className="ph-split" x1={splitX} x2={splitX} y1={PAD.top} y2={bottom} />}
          {h.days.length > 0 && <path className="ph-line" d={path} />}
          {showLow && <line className="ph-low" x1={PAD.left} x2={W - PAD.right} y1={lowY} y2={lowY} />}
          <line className="ph-today" x1={todayX} x2={todayX} y1={PAD.top} y2={bottom} />
          {p.marks.map((m) => (
            <g key={m.day}>
              <line className="ph-mark-line" x1={scale.x(m.day)} x2={scale.x(m.day)} y1={PAD.top} y2={bottom} />
              <circle className="ph-mark" cx={scale.x(m.day)} cy={scale.y(m.price)} r={4} />
            </g>
          ))}

          {bandBoxes.map((b) => b.w >= MIN_BAND_LABEL && (
            <ChartLabel
              key={b.key} className="ph-band-label" x={b.x + b.w / 2} y={BAND_LABEL_Y}
              anchor="middle" text={b.zh}
            />
          ))}
          {showSplit && (
            <g>
              <ChartLabel className="ph-axis" x={splitX - 5} y={bottom - 5} anchor="end" text="開局前" />
              {W - splitX >= MIN_IN_RUN_SPACE && (
                <ChartLabel className="ph-axis" x={splitX + 5} y={bottom - 5} text="局內" />
              )}
            </g>
          )}
          {showLow && (
            <ChartLabel
              className="ph-low-label" x={PAD.left + 5} y={lowY - 6}
              text={`歷史低價 ${formatMoney(p.lowestPrice)}`}
            />
          )}
          <ChartLabel className="ph-today-label" x={todayX} y={PAD.top - 4} anchor="end" text="今天" />
          {p.marks.map((m) => {
            const text = `你在這裡購買 ${formatMoney(m.price)}`
            const x = scale.x(m.day)
            return (
              <ChartLabel
                key={m.day} className="ph-mark-label" x={x} y={12} text={text}
                anchor={markAnchor(x, textWidth(text, 10), W)}
              />
            )
          })}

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
            {tipEvents.length > 0 && <span>節日：{tipEvents.join('、')}</span>}
          </div>
        )}
      </div>
      <p className="ph-legend">
        <span className="ph-legend-swatch" aria-hidden="true" />
        淺色區塊是節日特賣期間，滑過圖面可看名稱
      </p>
    </>
  )
}
