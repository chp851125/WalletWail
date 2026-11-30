import { useStoreCtx } from '../app/useStoreCtx.ts'
import type { Game } from '../data/types.ts'
import { formatDiscount, formatMoney } from '../lib/format.ts'

export function PriceTag({ game }: { game: Game }) {
  const { env, state } = useStoreCtx()
  const info = env.pricer.priceOn(game.id, state.today)
  if (!info) return <span className="muted">尚未發售</span>
  const level = env.pricer.discountLevel(info.discount)
  return (
    <span className="price-tag">
      {level !== 'none' && (
        <>
          <span className={`discount discount-${level}`}>
            {level === 'mega' && '神骨折 '}
            {formatDiscount(info.discount)}
          </span>
          <s className="muted">{formatMoney(game.basePrice)}</s>
        </>
      )}
      <strong>{formatMoney(info.price)}</strong>
    </span>
  )
}
