import { useEffect, useState } from 'react'
import { GameProvider, useGame } from './app/GameContext.tsx'
import { useRoute, type Route, type RouteName } from './app/router.ts'
import { ErrorBar } from './components/ErrorBar.tsx'
import { ExpiredBanner } from './components/ExpiredBanner.tsx'
import { SetupTopBar, TopBar } from './components/TopBar.tsx'
import { loadGames, loadMeta } from './data/loadData.ts'
import type { Game, Meta } from './data/types.ts'
import { EndedScreen } from './pages/EndedScreen.tsx'
import { Placeholder } from './pages/Placeholder.tsx'
import { SettingsPage } from './pages/SettingsPage.tsx'
import { SetupScreen } from './pages/SetupScreen.tsx'

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; games: Game[]; meta: Meta }

const PLACEHOLDERS: Record<Exclude<RouteName, 'settings'>, [title: string, step: number]> = {
  store: ['商城', 5],
  browse: ['全部遊戲', 5],
  game: ['遊戲詳情', 5],
  bone: ['骨折列表', 10],
  library: ['遊戲庫', 7],
  wishlist: ['願望單', 7],
  cart: ['購物車', 7],
  stats: ['統計', 9],
  rules: ['遊戲規則', 10],
  settle: ['結算', 10],
}

function Page({ route }: { route: Route }) {
  const { gamesById } = useGame()
  if (route.name === 'settings') return <SettingsPage />
  const [title, step] = PLACEHOLDERS[route.name]
  const { id } = route.params
  return (
    <Placeholder title={title} step={step}>
      {id && <p>{id}：{gamesById.get(id)?.name ?? '找不到這款遊戲'}</p>}
    </Placeholder>
  )
}

function Shell() {
  const { state } = useGame()
  const route = useRoute()

  if (state.phase === 'ended') return <EndedScreen />
  if (state.phase === 'setup') {
    return (
      <>
        <SetupTopBar />
        {route.name === 'rules' ? (
          <Placeholder title="遊戲規則" step={10}>
            <a href="#/store">返回開局畫面</a>
          </Placeholder>
        ) : (
          <SetupScreen />
        )}
      </>
    )
  }
  return (
    <>
      <TopBar />
      <ErrorBar />
      <ExpiredBanner />
      <Page route={route} />
    </>
  )
}

export default function App() {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' })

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
  }, [])

  if (load.status === 'ready') {
    return (
      <GameProvider games={load.games} meta={load.meta}>
        <Shell />
      </GameProvider>
    )
  }
  return (
    <main className="page">
      <h1>WalletWail（錢包哭哭庫）</h1>
      {load.status === 'loading' && <p>載入中…</p>}
      {load.status === 'error' && <p role="alert">載入失敗：{load.message}</p>}
    </main>
  )
}
