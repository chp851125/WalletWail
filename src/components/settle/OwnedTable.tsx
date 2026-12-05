import { useGame } from '../../app/GameContext.tsx'
import { formatMoney, VERDICT_TEXT } from '../../lib/format.ts'
import type { settleView } from '../../store/settle.ts'
import { GameCell } from '../GameCell.tsx'

const HEADERS = ['遊戲', '購買日', '購買價', '結算日現價', '史低價', '判定', '已玩']

export function OwnedTable({ owned }: { owned: ReturnType<typeof settleView>['owned'] }) {
  const { state, gamesById } = useGame()
  return (
    <div className="table-wrap">
      <table className="library-table">
        <thead>
          <tr>{HEADERS.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
        </thead>
        <tbody>
          {owned.map(({ gameId, day, price, comparison }) => {
            const cells = [
              `第 ${day - state.run!.startDay + 1} 天`,
              formatMoney(price),
              formatMoney(comparison.current),
              formatMoney(comparison.lowest),
              <span className={`verdict-${comparison.verdict}`}>
                {VERDICT_TEXT[comparison.verdict]}
              </span>,
              state.played.includes(gameId) ? <span aria-label="已玩">✓</span> : '',
            ]
            return (
              <tr key={gameId}>
                <td className="cell-game"><GameCell game={gamesById.get(gameId)!} link={false} /></td>
                {cells.map((content, i) => (
                  <td key={HEADERS[i + 1]} data-label={HEADERS[i + 1]}>
                    <div>{content}</div>
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
