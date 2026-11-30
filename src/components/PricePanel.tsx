import { useStoreCtx } from '../app/useStoreCtx.ts'
import type { Game } from '../data/types.ts'
import { formatDate, formatMoney } from '../lib/format.ts'
import { lowStatus } from '../store/detail.ts'
import { PriceTag } from './PriceTag.tsx'

export function PricePanel({ game }: { game: Game }) {
  const ctx = useStoreCtx()
  const { status, lowest, gap } = lowStatus(ctx, game.id)
  const { startDay } = ctx.state.run!
  const badge =
    status === 'low' ? '史低'
      : status === 'near' ? '接近史低'
        : lowest.discount === 0 ? '尚無特賣紀錄' : '非史低'
  const when = lowest.day < startDay ? '開局前' : `第 ${lowest.day - startDay + 1} 天`

  return (
    <div className="price-panel">
      <div className="row">
        <PriceTag game={game} />
        <span className={`status-badge status-${status}`}>{badge}</span>
      </div>
      <span>
        歷史低價 {formatMoney(lowest.price)}（{formatDate(lowest.day)}，{when}）
      </span>
      <span className="muted">
        {gap === 0 ? '現價就是史低' : `比史低高 ${formatMoney(gap)}`}
      </span>
    </div>
  )
}
