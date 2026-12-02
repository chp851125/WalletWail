import { useState } from 'react'
import { useConfirm } from '../app/DialogContext.tsx'
import { useGame } from '../app/GameContext.tsx'
import { AdultToggle } from '../components/AdultToggle.tsx'
import { ResetButton } from '../components/ResetButton.tsx'
import { dayIndex } from '../game/index.ts'

export function SettingsPage() {
  const { state, dispatch } = useGame()
  const ask = useConfirm()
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
  const settle = async () => {
    const ok = await ask({
      title: '現在結算？',
      message: '結算後就不能再購買或退款。',
      confirmText: '結算',
    })
    if (ok) dispatch({ type: 'SETTLE' })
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
