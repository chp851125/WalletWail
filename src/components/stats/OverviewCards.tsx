import type { ReactNode } from 'react'
import { formatMoney } from '../../lib/format.ts'
import type { overview, PricedGame } from '../../store/statsPage.ts'

function Card({ title, value, sub }: { title: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="stat-card">
      <span className="stat-title">{title}</span>
      <strong className="stat-value">{value}</strong>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  )
}

function GameCard({ title, item, link }: { title: string; item: PricedGame | null; link: boolean }) {
  if (!item) return <Card title={title} value="—" />
  const { id, name } = item.game
  return (
    <Card
      title={title}
      value={formatMoney(item.price)}
      sub={link ? <a href={`#/game/${encodeURIComponent(id)}`}>{name}</a> : name}
    />
  )
}

const percent = (value: number) => `${Math.round(value)}%`

interface Props {
  info: ReturnType<typeof overview>
  linkGames?: boolean
}

export function OverviewCards({ info, linkGames = true }: Props) {
  const perHour = (Math.round(info.costPerHour * 10) / 10).toLocaleString('zh-TW')
  return (
    <div className="stat-grid">
      <Card title="擁有數" value={`${info.ownedCount} 款`} />
      <Card title="總花費" value={formatMoney(info.spent)} />
      <Card title="省下金額" value={formatMoney(info.savedAmount)} sub={percent(info.savedPct)} />
      <Card
        title="史低命中率" value={percent(info.lowHitRate * 100)}
        sub={`${info.lowHitCount} / ${info.ownedCount} 款`}
      />
      <Card
        title="未玩比例" value={percent(info.unplayedRatio * 100)}
        sub={`${info.unplayedCount} 款未玩`}
      />
      <Card title="平均折扣" value={percent(info.avgDiscountPct)} />
      <Card title="平均每款花費" value={formatMoney(Math.round(info.avgPaid))} />
      <Card title="每小時成本（CP 值）" value={`NT$ ${perHour} / 小時`} />
      <GameCard title="最貴的一款" item={info.priciest} link={linkGames} />
      <GameCard title="最便宜的一款" item={info.cheapest} link={linkGames} />
      <Card
        title="退款" value={`${info.refund.count} 次`}
        sub={`共 ${formatMoney(info.refund.amount)}`}
      />
    </div>
  )
}
