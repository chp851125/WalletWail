import { useMemo, useState } from 'react'
import { useStoreCtx } from '../../app/useStoreCtx.ts'
import {
  eventBands, historyOf, priceStats, purchaseMarks, type HistoryRange,
} from '../../store/history.ts'
import { PriceChart } from './PriceChart.tsx'
import { PriceStatsCards } from './PriceStatsCards.tsx'

const RANGES: [HistoryRange, string][] = [['all', '全部'], [90, '90 天'], [30, '30 天']]

export function PriceHistoryTab({ gameId }: { gameId: string }) {
  const ctx = useStoreCtx()
  const [range, setRange] = useState<HistoryRange>('all')
  const { state, env } = ctx
  const startDay = state.run!.startDay
  const owned = state.purchases.filter((p) => p.gameId === gameId && p.refundedDay === undefined)
    .map((p) => `${p.day}:${p.price}`).join(',')

  // ctx 每次 render 都是新物件；快取鍵為這幾個值
  const data = useMemo(() => {
    const history = historyOf(ctx, gameId, range)
    return {
      history,
      stats: priceStats(ctx, gameId),
      bands: eventBands(ctx, history.fromDay, history.toDay),
      marks: purchaseMarks(ctx, gameId, history.fromDay, history.toDay),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId, state.today, range, state.run!.seed, owned])

  return (
    <div className="ph-tab">
      <div className="ph-head">
        <h2>價格歷史</h2>
        <div className="ph-ranges" role="group" aria-label="圖表範圍">
          {RANGES.map(([id, label]) => (
            <button
              key={String(id)}
              type="button"
              aria-pressed={range === id}
              onClick={() => setRange(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <PriceStatsCards stats={data.stats} startDay={startDay} meta={env.meta} />
      {data.history.days.length < 2 ? (
        <p className="muted">資料還不夠多，過幾天再來看</p>
      ) : (
        <PriceChart
          history={data.history}
          basePrice={data.stats.basePrice}
          startDay={startDay}
          lowestPrice={data.stats.lowest.price}
          lowestDiscount={data.stats.lowest.discount}
          bands={data.bands}
          marks={data.marks}
          meta={env.meta}
        />
      )}
    </div>
  )
}
