import { RESET_CONFIRM, SETTLE_CONFIRM } from './confirmTexts.ts'
import { useConfirm } from './DialogContext.tsx'
import { useGame } from './GameContext.tsx'
import { navigate } from './router.ts'

export function useRunActions() {
  const { dispatch } = useGame()
  const ask = useConfirm()
  return {
    settle: async () => {
      if (await ask(SETTLE_CONFIRM)) dispatch({ type: 'SETTLE' })
    },
    reset: async () => {
      if (!(await ask(RESET_CONFIRM))) return
      dispatch({ type: 'RESET' })
      navigate('/store')
    },
  }
}
