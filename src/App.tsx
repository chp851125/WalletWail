import { useEffect, useState } from 'react'
import { DialogProvider } from './app/DialogContext.tsx'
import { GameProvider, useGame } from './app/GameContext.tsx'
import { useRoute, type Route, type RouteName } from './app/router.ts'
import { useAchievementToasts } from './app/useAchievementToasts.ts'
import { UiProvider } from './app/UiContext.tsx'
import { ErrorBar } from './components/ErrorBar.tsx'
import { ExpiredBanner } from './components/ExpiredBanner.tsx'
import { NoticeToast } from './components/NoticeToast.tsx'
import { SetupTopBar, TopBar } from './components/TopBar.tsx'
import { loadGames, loadMeta } from './data/loadData.ts'
import type { Game, Meta } from './data/types.ts'
import { BonePage } from './pages/BonePage.tsx'
import { BrowsePage } from './pages/BrowsePage.tsx'
import { CartPage } from './pages/CartPage.tsx'
import { LibraryPage } from './pages/LibraryPage.tsx'
import { WishlistPage } from './pages/WishlistPage.tsx'
import { CoversPage } from './pages/CoversPage.tsx'
import { EndedScreen } from './pages/EndedScreen.tsx'
import { GameDetailPage } from './pages/GameDetailPage.tsx'
import { Placeholder } from './pages/Placeholder.tsx'
import { SettingsPage } from './pages/SettingsPage.tsx'
import { SetupScreen } from './pages/SetupScreen.tsx'
import { StatsPage } from './pages/StatsPage.tsx'
import { StorePage } from './pages/StorePage.tsx'

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; games: Game[]; meta: Meta }

type PlaceholderName = Exclude<
  RouteName,
  'settings' | 'store' | 'browse' | 'game' | 'covers' | 'cart' | 'library' | 'wishlist' | 'stats' | 'bone'
>

const PLACEHOLDERS: Record<PlaceholderName, [title: string, step: number]> = {
  rules: ['遊戲規則', 11],
  settle: ['結算', 11],
}

function Page({ route }: { route: Route }) {
  if (route.name === 'settings') return <SettingsPage />
  if (route.name === 'store') return <StorePage />
  if (route.name === 'browse') return <BrowsePage />
  if (route.name === 'covers') return <CoversPage />
  if (route.name === 'cart') return <CartPage />
  if (route.name === 'library') return <LibraryPage />
  if (route.name === 'wishlist') return <WishlistPage />
  if (route.name === 'stats') return <StatsPage />
  if (route.name === 'bone') return <BonePage />
  if (route.name === 'game') {
    return <GameDetailPage key={route.params.id} id={route.params.id} />
  }
  const [title, step] = PLACEHOLDERS[route.name]
  return <Placeholder title={title} step={step} />
}

function Shell() {
  const { state } = useGame()
  const route = useRoute()
  useAchievementToasts()

  // 封面圖鑑不依賴遊戲狀態，任何階段都能開
  if (route.name === 'covers' && state.phase !== 'playing') return <CoversPage />
  if (state.phase === 'ended') return <EndedScreen />
  if (state.phase === 'setup') {
    return (
      <>
        <SetupTopBar />
        {route.name === 'rules' ? (
          <Placeholder title="遊戲規則" step={11}>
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
      <NoticeToast />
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
      <DialogProvider>
        <GameProvider games={load.games} meta={load.meta}>
          <UiProvider>
            <Shell />
          </UiProvider>
        </GameProvider>
      </DialogProvider>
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
