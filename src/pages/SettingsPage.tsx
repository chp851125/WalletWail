import { useState } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { useRunActions } from '../app/useRunActions.ts'
import { AdultToggle } from '../components/AdultToggle.tsx'
import { ResetButton } from '../components/ResetButton.tsx'
import { dayIndex } from '../game/index.ts'

export function SettingsPage() {
  const { state } = useGame()
  const { settle } = useRunActions()
  const [copied, setCopied] = useState('')
  const { seed, days } = state.run!

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(seed)
      setCopied('已複製')
    } catch {
      setCopied('複製失敗，請手動選取')
    }
  }

  return (
    <main className="page">
      <h1>設定</h1>
      <section className="panel">
        <AdultToggle />
      </section>
      <section className="panel">
        <div className="row">
          <span>局種子：<code>{seed}</code></span>
          <button type="button" onClick={copy}>複製</button>
          <span className="muted" role="status">{copied}</span>
        </div>
        <p>局長：{days === null ? '無上限' : `${days} 天`}</p>
        <p>目前第 {dayIndex(state)} 天</p>
      </section>
      <div className="row">
        <button type="button" onClick={settle}>結算</button>
        <ResetButton />
      </div>
    </main>
  )
}
