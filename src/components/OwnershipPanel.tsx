import { useGame } from '../app/GameContext.tsx'
import type { Comparison } from '../game/index.ts'
import { formatDiscount, formatMoney } from '../lib/format.ts'
import type { ownershipInfo } from '../store/detail.ts'

function verdictText({ verdict, vsCurrent }: Comparison): string {
  const diff = formatMoney(Math.abs(vsCurrent))
  if (verdict === 'earlier') return `早買賺到，現價比你買的貴 ${diff}`
  if (verdict === 'later') return `晚買更划算，現價比你買的便宜 ${diff}`
  return '與現價相同'
}

type Props = NonNullable<ReturnType<typeof ownershipInfo>>

export function OwnershipPanel({ purchase, comparison, refund }: Props) {
  const { state, dispatch, gamesById } = useGame()
  const buyDay = purchase.day - state.run!.startDay + 1
  const ask = () => {
    const name = gamesById.get(purchase.gameId)!.name
    if (window.confirm(`確定要退款《${name}》？將退回 ${formatMoney(purchase.price)}。`)) {
      dispatch({ type: 'REFUND', gameId: purchase.gameId })
    }
  }

  return (
    <div className="price-panel">
      <strong className="owned-title">已在遊戲庫</strong>
      <span>
        第 {buyDay} 天以 {formatMoney(purchase.price)} 購買
        {purchase.discount > 0 && `（${formatDiscount(purchase.discount)}）`}
      </span>
      <span>{verdictText(comparison)}</span>
      <span className="muted">與史低相差 {formatMoney(comparison.vsLowest)}</span>
      {refund.canRefund ? (
        <div className="row">
          <span>可退款（還剩 {refund.daysLeft} 天）</span>
          <button type="button" onClick={ask}>退款</button>
        </div>
      ) : (
        <span className="muted">{refund.reason}</span>
      )}
    </div>
  )
}
