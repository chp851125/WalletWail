import { useEffect } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { useRoute, type RouteName } from '../app/router.ts'
import { dayIndex } from '../game/index.ts'
import { formatDate, formatMoney } from '../lib/format.ts'

const NAV: [RouteName, string][] = [
  ['store', '商城'],
  ['bone', '骨折'],
  ['library', '遊戲庫'],
  ['wishlist', '願望單'],
  ['stats', '統計'],
  ['rules', '規則'],
]

const SHORTCUT_IGNORE = 'input, textarea, select, button, a, [contenteditable]'

function Brand() {
  return (
    <a className="brand" href="#/store">
      WalletWail<small>錢包哭哭庫</small>
    </a>
  )
}

export function SetupTopBar() {
  const { name } = useRoute()
  return (
    <header className="topbar">
      <Brand />
      <nav className="nav">
        <a href="#/rules" aria-current={name === 'rules' ? 'page' : undefined}>規則</a>
      </nav>
    </header>
  )
}

export function TopBar() {
  const { state, dispatch } = useGame()
  const { name } = useRoute()
  const current = (page: RouteName) => (name === page ? 'page' : undefined)
  const days = state.run?.days

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== ' ') return
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.target instanceof Element && e.target.closest(SHORTCUT_IGNORE)) return
      e.preventDefault()
      dispatch({ type: 'NEXT_DAY' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch])

  return (
    <header className="topbar">
      <Brand />
      <nav className="nav">
        {NAV.map(([page, label]) => (
          <a key={page} href={`#/${page}`} aria-current={current(page)}>{label}</a>
        ))}
      </nav>
      <div className="status">
        <span>
          第 {dayIndex(state)}{days != null && ` / ${days}`} 天 · {formatDate(state.today)}
        </span>
        <span title="錢包餘額">{state.wallet === null ? '∞' : formatMoney(state.wallet)}</span>
        <button
          type="button"
          className="primary"
          title={state.expired ? '已到設定天數' : '快捷鍵：→ 或 Space'}
          onClick={() => dispatch({ type: 'NEXT_DAY' })}
        >
          下一天
        </button>
        <a className="settings-link" href="#/cart" aria-current={current('cart')}>
          購物車（{state.cart.length}）
        </a>
        <a className="settings-link" href="#/settings" aria-current={current('settings')}>設定</a>
      </div>
    </header>
  )
}
