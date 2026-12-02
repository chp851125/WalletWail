import { useConfirm } from '../app/DialogContext.tsx'
import { useGame } from '../app/GameContext.tsx'
import { navigate } from '../app/router.ts'

export function ResetButton() {
  const { dispatch } = useGame()
  const ask = useConfirm()
  const reset = async () => {
    const ok = await ask({
      title: '重置所有進度？',
      message: '所有購買、願望單與統計都會清除，並回到開局畫面。',
      confirmText: '重置',
      tone: 'danger',
    })
    if (!ok) return
    dispatch({ type: 'RESET' })
    navigate('/store')
  }
  return <button type="button" className="danger" onClick={reset}>RESET</button>
}
