import { useRunActions } from '../app/useRunActions.ts'

export function ResetButton() {
  const { reset } = useRunActions()
  return <button type="button" className="danger" onClick={reset}>RESET</button>
}
