import { useGame } from '../app/GameContext.tsx'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import { OwnershipPanel } from '../components/OwnershipPanel.tsx'
import { PricePanel } from '../components/PricePanel.tsx'
import type { Game } from '../data/types.ts'
import { ownershipInfo } from '../store/detail.ts'

export function PurchaseArea({ game }: { game: Game }) {
  const { dispatch } = useGame()
  const ctx = useStoreCtx()
  const gameId = game.id
  const owned = ownershipInfo(ctx, gameId)
  if (owned) return <OwnershipPanel {...owned} />
  const inCart = ctx.state.cart.includes(gameId)
  const wished = ctx.state.wishlist.some((w) => w.gameId === gameId)

  return (
    <>
      <PricePanel game={game} />
      <div className="row">
        {inCart ? (
          <a className="button-link" href="#/cart">已在購物車</a>
        ) : (
          <button
            type="button"
            className="primary"
            onClick={() => dispatch({ type: 'ADD_TO_CART', gameId })}
          >
            加入購物車
          </button>
        )}
        <button
          type="button"
          onClick={() =>
            dispatch({ type: wished ? 'WISHLIST_REMOVE' : 'WISHLIST_ADD', gameId })
          }
        >
          {wished ? '移出願望單' : '加入願望單'}
        </button>
      </div>
    </>
  )
}
