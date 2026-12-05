import { useGame } from '../../app/GameContext.tsx'
import type { Purchase } from '../../game/index.ts'
import { formatMoney } from '../../lib/format.ts'
import { GameCell } from '../GameCell.tsx'

export function RefundList({ refunded }: { refunded: Purchase[] }) {
  const { state, gamesById } = useGame()
  const dayNo = (day: number) => day - state.run!.startDay + 1
  return (
    <details className="panel refund-log">
      <summary>退款紀錄（{refunded.length}）</summary>
      {refunded.length === 0 && <p className="muted">沒有退款紀錄</p>}
      <ul className="item-list">
        {refunded.map((p) => (
          <li key={`${p.gameId}-${p.day}`} className="item-row settle-refund">
            <GameCell game={gamesById.get(p.gameId)!} link={false} />
            <div className="item-info">
              <span>購買價 {formatMoney(p.price)}</span>
              <span className="muted">
                第 {dayNo(p.day)} 天購買 · 第 {dayNo(p.refundedDay!)} 天退款
              </span>
            </div>
          </li>
        ))}
      </ul>
    </details>
  )
}
