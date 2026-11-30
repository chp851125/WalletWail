import { useGame } from '../app/GameContext.tsx'

export function AdultToggle() {
  const { state, dispatch } = useGame()
  return (
    <div className="row">
      <label>
        <input
          type="checkbox"
          checked={state.settings.showAdult}
          onChange={(e) => dispatch({ type: 'SET_SHOW_ADULT', value: e.target.checked })}
        />{' '}
        顯示成人向遊戲
      </label>
      <span className="muted">重整頁面後會恢復為關閉</span>
    </div>
  )
}
