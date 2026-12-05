import { useEffect, useRef, useState, type ReactNode } from 'react'
import { DialogProvider } from './app/DialogContext.tsx'
import { GameProvider, useGame } from './app/GameContext.tsx'
import { redirect, useRoute, type Route, type RouteName } from './app/router.ts'
import { useAchievementToasts } from './app/useAchievementToasts.ts'
import { UiProvider } from './app/UiContext.tsx'
import { ErrorBar } from './components/ErrorBar.tsx'
import { ExpiredBanner } from './components/ExpiredBanner.tsx'
import { NoticeToast } from './components/NoticeToast.tsx'
import { SimpleTopBar, TopBar } from './components/TopBar.tsx'
import { loadGames, loadMeta } from './data/loadData.ts'
import type { Game, Meta } from './data/types.ts'
import { BonePage } from './pages/BonePage.tsx'
import { BrowsePage } from './pages/BrowsePage.tsx'
import { CartPage } from './pages/CartPage.tsx'
import { LibraryPage } from './pages/LibraryPage.tsx'
import { WishlistPage } from './pages/WishlistPage.tsx'
import { CoversPage } from './pages/CoversPage.tsx'
import { GameDetailPage } from './pages/GameDetailPage.tsx'
import { RulesPage } from './pages/RulesPage.tsx'
import { SettingsPage } from './pages/SettingsPage.tsx'
import { SettlePage } from './pages/SettlePage.tsx'
import { SetupScreen } from './pages/SetupScreen.tsx'
import { StatsPage } from './pages/StatsPage.tsx'
import { StorePage } from './pages/StorePage.tsx'

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; games: Game[]; meta: Meta }

// 遊戲進行中沒有結算頁
function ToStore() {
  useEffect(() => redirect('/store'), [])
  return null
}

const PAGES: Record<Exclude<RouteName, 'game'>, () => ReactNode> = {
  store: StorePage,
  browse: BrowsePage,
  bone: BonePage,
  library: LibraryPage,
  wishlist: WishlistPage,
  cart: CartPage,
  stats: StatsPage,
  rules: RulesPage,
  settings: SettingsPage,
  settle: ToStore,
  covers: CoversPage,
}

function Page({ route }: { route: Route }) {
  if (route.name === 'game') {
    return <GameDetailPage key={route.params.id} id={route.params.id} />
  }
  const Current = PAGES[route.name]
  return <Current />
}

function Shell() {
  const { state } = useGame()
  const route = useRoute()
  useAchievementToasts()
  const lastPhase = useRef(state.phase)

  // 在規則頁按結算時也要看到結算頁
  useEffect(() => {
    if (state.phase === 'ended' && lastPhase.current !== 'ended') redirect('/settle')
    lastPhase.current = state.phase
  }, [state.phase])

  // 封面圖鑑不依賴遊戲狀態，任何階段都能開
  if (route.name === 'covers' && state.phase !== 'playing') return <CoversPage />
  if (state.phase === 'setup') {
    return (
      <>
        <SimpleTopBar />
        {route.name === 'rules' ? <RulesPage /> : <SetupScreen />}
      </>
    )
  }
  if (state.phase === 'ended') {
    return (
      <>
        <SimpleTopBar />
        {route.name === 'rules' ? <RulesPage /> : <SettlePage />}
        <NoticeToast />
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
