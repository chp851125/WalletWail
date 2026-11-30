import { useGame } from '../app/GameContext.tsx'

export function ErrorBar() {
  const { state, dispatch } = useGame()
  if (!state.lastError) return null
  return (
    <div className="error-bar" role="alert">
      <span>{state.lastError.message}</span>
      <button type="button" onClick={() => dispatch({ type: 'CLEAR_ERROR' })}>關閉</button>
    </div>
  )
}
