import { useState } from 'react'
import { useShopActions } from '../app/useShopActions.tsx'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import { GameCell } from '../components/GameCell.tsx'
import { PriceTag } from '../components/PriceTag.tsx'
import { StatusBadge } from '../components/StatusBadge.tsx'
import { formatMoney } from '../lib/format.ts'
import { cartSummary } from '../store/lists.ts'

export function CartPage() {
  const ctx = useStoreCtx()
  const actions = useShopActions()
  const [done, setDone] = useState(false)
  const { lines, total, wallet, remaining, slotsLeft, issues } = cartSummary(ctx)

  if (lines.length === 0) {
    return (
      <main className="page">
        <h1>購物車</h1>
        {done && (
          <p className="panel">
            結帳完成！<a href="#/library">前往遊戲庫</a>
          </p>
        )}
        <p>購物車是空的</p>
        <a className="button-link" href="#/browse">前往瀏覽遊戲</a>
      </main>
    )
  }

  return (
    <main className="page">
      <h1>購物車</h1>
      <ul className="item-list">
        {lines.map(({ game, lowStatus }) => (
          <li key={game.id} className="item-row">
            <GameCell game={game} />
            <div className="item-info">
              <PriceTag game={game} />
              <StatusBadge status={lowStatus.status} lowest={lowStatus.lowest} />
            </div>
            <button type="button" onClick={() => actions.item('REMOVE_FROM_CART', game.id)}>
              移除
            </button>
          </li>
        ))}
      </ul>
      <section className="panel cart-summary">
        <dl className="summary-list">
          <dt>小計（{lines.length} 款）</dt>
          <dd>{formatMoney(total)}</dd>
          <dt>目前錢包</dt>
          <dd>{wallet === null ? '∞' : formatMoney(wallet)}</dd>
          <dt>結帳後餘額</dt>
          <dd className={remaining !== null && remaining < 0 ? 'error-text' : undefined}>
            {remaining === null ? '∞' : formatMoney(remaining)}
          </dd>
        </dl>
        {slotsLeft !== null && <p>還可再買 {Math.max(0, slotsLeft)} 款</p>}
        {issues.map((issue) => (
          <p key={issue.code} className="issue-text">{issue.message}</p>
        ))}
        <div className="row">
          <button type="button" className="primary" onClick={() => setDone(actions.checkout())}>
            結帳
          </button>
          <button type="button" onClick={actions.clearCart}>清空購物車</button>
        </div>
        <p className="muted">價格每天會變動，結帳以今天的價格為準</p>
      </section>
    </main>
  )
}
