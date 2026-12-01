import { useStoreCtx } from '../app/useStoreCtx.ts'
import type { Game } from '../data/types.ts'
import { formatDate, formatMoney } from '../lib/format.ts'
import { lowStatus } from '../store/detail.ts'
import { PriceTag } from './PriceTag.tsx'
import { StatusBadge } from './StatusBadge.tsx'

export function PricePanel({ game }: { game: Game }) {
  const ctx = useStoreCtx()
  const { status, lowest, gap } = lowStatus(ctx, game.id)
  const { startDay } = ctx.state.run!
  const when = lowest.day < startDay ? '開局前' : `第 ${lowest.day - startDay + 1} 天`

  return (
    <div className="price-panel">
      <div className="row">
        <PriceTag game={game} />
        <StatusBadge status={status} lowest={lowest} />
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
