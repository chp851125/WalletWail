import { useGame } from '../app/GameContext.tsx'
import { useShopActions } from '../app/useShopActions.tsx'
import { GameCell } from '../components/GameCell.tsx'
import type { Comparison } from '../game/index.ts'
import { formatMoney } from '../lib/format.ts'
import type { LibraryRow } from '../store/lists.ts'

const HEADERS = [
  '遊戲', '購買日', '購買價', '現價', '史低價', '對比現價', '對比史低', '判定', '持有', '已玩', '退款',
]

const VERDICTS: Record<Comparison['verdict'], string> = {
  earlier: '早買賺到',
  later: '晚買更划算',
  same: '持平',
}

// 正值代表買得比該價格貴
function Diff({ value }: { value: number }) {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '±'
  const tone = value > 0 ? 'diff-over' : value < 0 ? 'diff-under' : 'muted'
  return <span className={tone}>{sign}{formatMoney(Math.abs(value))}</span>
}

function Row({ row }: { row: LibraryRow }) {
  const { state, dispatch } = useGame()
  const actions = useShopActions()
  const { game, purchase, comparison, refund, played, lowAtPurchase } = row
  const cells = [
    <>第 {purchase.day - state.run!.startDay + 1} 天</>,
    <>
      {formatMoney(purchase.price)}
      {lowAtPurchase && <span className="low-badge" title="購買當時是史低">史低</span>}
    </>,
    formatMoney(comparison.current),
    formatMoney(comparison.lowest),
    <Diff value={comparison.vsCurrent} />,
    <Diff value={comparison.vsLowest} />,
    <span className={`verdict verdict-${comparison.verdict}`}>
      {VERDICTS[comparison.verdict]}
    </span>,
    <>{comparison.heldDays} 天</>,
    <button
      type="button"
      aria-pressed={played}
      onClick={() =>
        dispatch({ type: played ? 'UNMARK_PLAYED' : 'MARK_PLAYED', gameId: game.id })
      }
    >
      {played ? '已玩' : '未玩'}
    </button>,
    refund.canRefund ? (
      <button type="button" onClick={() => actions.refund(game.id)}>
        退款（剩 {refund.daysLeft} 天）
      </button>
    ) : (
      <span className="muted">{refund.reason}</span>
    ),
  ]

  return (
    <tr>
      <td className="cell-game"><GameCell game={game} /></td>
      {cells.map((content, i) => (
        <td key={HEADERS[i + 1]} data-label={HEADERS[i + 1]}>
          <div>{content}</div>
        </td>
      ))}
    </tr>
  )
}

export function LibraryTable({ rows }: { rows: LibraryRow[] }) {
  return (
    <div className="table-wrap">
      <table className="library-table">
        <thead>
          <tr>{HEADERS.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => <Row key={row.game.id} row={row} />)}
        </tbody>
      </table>
    </div>
  )
}
