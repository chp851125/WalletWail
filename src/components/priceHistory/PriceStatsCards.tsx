import type { Meta } from '../../data/types.ts'
import { formatDate, formatMoney } from '../../lib/format.ts'
import { sourceLabel, type priceStats } from '../../store/history.ts'

type Stats = ReturnType<typeof priceStats>

interface Props {
  stats: Stats
  startDay: number
  meta: Meta
}

function Card({ title, value, sub }: { title: string; value: string; sub?: string }) {
  return (
    <div className="ph-card">
      <span className="ph-card-title">{title}</span>
      <strong className="ph-card-value">{value}</strong>
      {sub && <span className="ph-card-sub">{sub}</span>}
    </div>
  )
}

const dayLabel = (day: number, startDay: number) =>
  day >= startDay ? `第 ${day - startDay + 1} 天` : '開局前'

export function PriceStatsCards({ stats: s, startDay, meta }: Props) {
  const never = s.saleCount === 0
  const lastValue = s.currentSale ? '進行中' : s.lastSale ? `${s.lastSale.daysAgo} 天前` : '—'
  const lastSub = s.currentSale
    ? `-${s.currentSale.maxDiscount}%`
    : s.lastSale
      ? `-${s.lastSale.maxDiscount}% · ${formatDate(s.lastSale.endDay)}`
      : undefined
  const bought = s.purchase

  return (
    <>
      {never && <p className="ph-empty muted">這款遊戲還沒有特賣紀錄</p>}
      <div className="ph-cards">
        <Card
          title="歷史低價"
          value={formatMoney(s.lowest.price)}
          sub={`${formatDate(s.lowest.day)} · ${dayLabel(s.lowest.day, startDay)}`}
        />
        <Card
          title="原價"
          value={formatMoney(s.basePrice)}
          sub={s.current.price === s.basePrice ? '現價相同' : `現價 ${formatMoney(s.current.price)}`}
        />
        <Card title="平均折扣" value={`${Math.round(s.avgDiscount * 10) / 10}%`} />
        <Card
          title="特賣次數"
          value={`${s.saleCount} 次`}
          sub={`約占 ${Math.round(s.saleDayRatio * 100)}% 天數`}
        />
        <Card title="上次特賣" value={lastValue} sub={lastSub} />
        <Card
          title="最深折扣"
          value={s.deepest ? `-${s.deepest.maxDiscount}%` : '—'}
          sub={s.deepest ? sourceLabel(s.deepest.source, s.deepest.eventId, meta) : undefined}
        />
        <Card
          title="距史低"
          value={s.gapToLow === 0 ? '現價就是史低' : `+${formatMoney(s.gapToLow)}`}
        />
        <Card
          title="你的購買"
          value={bought ? formatMoney(bought.price) : '尚未購買'}
          sub={
            bought
              ? `第 ${bought.day - startDay + 1} 天，${bought.wasHistoricalLow ? '史低' : '非史低'}`
              : undefined
          }
        />
      </div>
    </>
  )
}
