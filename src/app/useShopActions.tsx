import { gameReducer, ownedPurchases, type Action } from '../game/index.ts'
import { formatMoney } from '../lib/format.ts'
import { useConfirm } from './DialogContext.tsx'
import { useGame } from './GameContext.tsx'
import { useUi, type NoticeKind } from './UiContext.tsx'

type ItemAction = 'ADD_TO_CART' | 'REMOVE_FROM_CART' | 'WISHLIST_ADD' | 'WISHLIST_REMOVE'

const ITEM_TEXT: Record<ItemAction, [text: string, kind: NoticeKind]> = {
  ADD_TO_CART: ['已加入購物車', 'success'],
  REMOVE_FROM_CART: ['已移出購物車', 'info'],
  WISHLIST_ADD: ['已加入願望單', 'success'],
  WISHLIST_REMOVE: ['已移出願望單', 'info'],
}

export function useShopActions() {
  const { state, dispatch, env, gamesById } = useGame()
  const { showNotice } = useUi()
  const ask = useConfirm()
  const nameOf = (gameId: string) => gamesById.get(gameId)!.name

  // reducer 是純函式，先試算結果；失敗訊息交給 ErrorBar
  const perform = (action: Action) => {
    const next = gameReducer(state, action, env)
    dispatch(action)
    return next
  }

  return {
    item(type: ItemAction, gameId: string) {
      if (perform({ type, gameId }).lastError) return
      const [text, kind] = ITEM_TEXT[type]
      showNotice(`《${nameOf(gameId)}》${text}`, kind)
    },
    clearCart() {
      if (!perform({ type: 'CLEAR_CART' }).lastError) showNotice('已清空購物車', 'info')
    },
    checkout(): boolean {
      const count = perform({ type: 'CHECKOUT' }).purchases.length - state.purchases.length
      if (count <= 0) return false
      showNotice(`結帳成功，買下 ${count} 款遊戲`, 'success')
      return true
    },
    async refund(gameId: string) {
      const purchase = ownedPurchases(state).find((p) => p.gameId === gameId)
      if (!purchase) return
      const name = nameOf(gameId)
      const money = formatMoney(purchase.price)
      const left = env!.meta.refund.windowDays - (state.today - purchase.day)
      const ok = await ask({
        title: '確定退款？',
        message: (
          <>
            <p>遊戲：《{name}》</p>
            <p>退款金額：{money}</p>
            <p>剩餘可退天數：{left} 天</p>
          </>
        ),
        confirmText: '退款',
      })
      if (!ok) return
      if (!perform({ type: 'REFUND', gameId }).lastError) {
        showNotice(`《${name}》已退款 ${money}`, 'success')
      }
    },
  }
}
