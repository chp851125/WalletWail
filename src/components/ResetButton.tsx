import { useGame } from '../app/GameContext.tsx'
import { navigate } from '../app/router.ts'

export function ResetButton() {
  const { dispatch } = useGame()
  const reset = () => {
    if (!window.confirm('確定要 RESET？本局所有進度會清除。')) return
    dispatch({ type: 'RESET' })
    navigate('/store')
  }
  return <button type="button" className="danger" onClick={reset}>RESET</button>
}
