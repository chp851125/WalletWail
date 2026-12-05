import { useEffect, useState } from 'react'
import { DialogProvider } from './app/DialogContext.tsx'
import { GameProvider } from './app/GameContext.tsx'
import { Shell } from './app/Shell.tsx'
import { UiProvider } from './app/UiContext.tsx'
import { loadGames, loadMeta } from './data/loadData.ts'
import type { Game, Meta } from './data/types.ts'
import { LoadScreen } from './pages/LoadScreen.tsx'

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; games: Game[]; meta: Meta }

export default function App() {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    const run = async () => {
      const meta = await loadMeta()
      const games = await loadGames(meta)
      if (active) setLoad({ status: 'ready', games, meta })
    }
    run().catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error)
      if (active) setLoad({ status: 'error', message })
    })
    return () => {
      active = false
    }
  }, [attempt])

  const retry = () => {
    setLoad({ status: 'loading' })
    setAttempt((n) => n + 1)
  }

  if (load.status !== 'ready') {
    return <LoadScreen error={load.status === 'error' ? load.message : null} onRetry={retry} />
  }
  return (
    <DialogProvider>
      <GameProvider games={load.games} meta={load.meta}>
        <UiProvider>
          <Shell />
        </UiProvider>
      </GameProvider>
    </DialogProvider>
  )
}
