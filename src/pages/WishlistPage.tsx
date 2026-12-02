import { useState } from 'react'
import { useShopActions } from '../app/useShopActions.tsx'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import { GameCell } from '../components/GameCell.tsx'
import { PriceTag } from '../components/PriceTag.tsx'
import { StatusBadge } from '../components/StatusBadge.tsx'
import { formatMoney } from '../lib/format.ts'
import { wishlistRows, type WishlistRow, type WishlistSort } from '../store/lists.ts'

const SORTS: [WishlistSort, string][] = [
  ['discount', '折扣最多'],
  ['price', '現價低到高'],
  ['gapToLow', '離史低最近'],
  ['addedDay', '加入日（新到舊）'],
]

function Row({ row }: { row: WishlistRow }) {
  const { state } = useStoreCtx()
  const actions = useShopActions()
  const { game, addedDay, addedPrice, lowStatus, onSale } = row
  const inCart = state.cart.includes(game.id)
  return (
    <li className={onSale ? 'item-row on-sale' : 'item-row'}>
      <GameCell game={game} />
      <div className="item-info">
        <div className="row">
          <PriceTag game={game} />
          <StatusBadge status={lowStatus.status} lowest={lowStatus.lowest} />
        </div>
        <span className="muted">
          第 {addedDay - state.run!.startDay + 1} 天加入 · 加入時{' '}
          {addedPrice === null ? '—' : formatMoney(addedPrice)}
        </span>
        <span className="muted">
          {lowStatus.gap === 0 ? '現價就是史低' : `比史低高 ${formatMoney(lowStatus.gap)}`}
        </span>
      </div>
      <div className="row">
        {inCart ? (
          <a className="button-link" href="#/cart">已在購物車</a>
        ) : (
          <button
            type="button"
            className="primary"
            onClick={() => actions.item('ADD_TO_CART', game.id)}
          >
            加入購物車
          </button>
        )}
        <button type="button" onClick={() => actions.item('WISHLIST_REMOVE', game.id)}>
          移除
        </button>
      </div>
    </li>
  )
}

export function WishlistPage() {
  const ctx = useStoreCtx()
  const [sort, setSort] = useState<WishlistSort>('discount')
  const rows = wishlistRows(ctx, sort)
  const hidden = ctx.state.wishlist.length - rows.length

  return (
    <main className="page">
      <h1>願望單</h1>
      {hidden > 0 && (
        <p className="muted">
          有 {hidden} 款成人向遊戲被隱藏（可在<a href="#/settings">設定</a>開啟）
        </p>
      )}
      {ctx.state.wishlist.length === 0 && (
        <>
          <p>願望單是空的。在遊戲詳情頁按「加入願望單」，就能在這裡比較價格、等特賣。</p>
          <a className="button-link" href="#/browse">前往瀏覽遊戲</a>
        </>
      )}
      {rows.length > 0 && (
        <>
          <label>
            排序{' '}
            <select value={sort} onChange={(e) => setSort(e.target.value as WishlistSort)}>
              {SORTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <ul className="item-list">
            {rows.map((row) => <Row key={row.game.id} row={row} />)}
          </ul>
        </>
      )}
    </main>
  )
}
