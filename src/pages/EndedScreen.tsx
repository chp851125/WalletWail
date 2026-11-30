import { useGame } from '../app/GameContext.tsx'
import { ResetButton } from '../components/ResetButton.tsx'
import { settlement } from '../game/index.ts'
import { formatMoney } from '../lib/format.ts'
import { Placeholder } from './Placeholder.tsx'

export function EndedScreen() {
  const { state, env } = useGame()
  const report = settlement(state, env!)
  return (
    <Placeholder title="結算" step={10}>
      <section className="panel">
        <p>擁有數：{report.owned.length}</p>
        <p>總花費：{formatMoney(report.stats.spent)}</p>
        <p>退款數：{report.refunded.length}</p>
      </section>
      <ResetButton />
    </Placeholder>
  )
}
