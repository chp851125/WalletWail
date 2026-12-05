import { Suspense, useEffect, useRef, type ReactNode } from 'react'
import { ErrorBar } from '../components/ErrorBar.tsx'
import { ExpiredBanner } from '../components/ExpiredBanner.tsx'
import { NoticeToast } from '../components/NoticeToast.tsx'
import { SkipLink } from '../components/SkipLink.tsx'
import { SimpleTopBar, TopBar } from '../components/TopBar.tsx'
import { SetupScreen } from '../pages/SetupScreen.tsx'
import { StorePage } from '../pages/StorePage.tsx'
import { toDay } from '../engine/calendar.ts'
import { isVisible } from '../store/visibility.ts'
import { useGame } from './GameContext.tsx'
import * as Lazy from './lazyPages.ts'
import { redirect, useRoute, type Route, type RouteName } from './router.ts'
import { RouteEffects } from './RouteEffects.tsx'
import { useAchievementToasts } from './useAchievementToasts.ts'

type View = RouteName | 'setup'

const TITLES: Record<View, string> = {
  setup: '開局',
  store: '商城',
  browse: '全部遊戲',
  game: '遊戲詳情',
  bone: '骨折',
  library: '遊戲庫',
  wishlist: '願望單',
  cart: '購物車',
  stats: '統計',
  rules: '規則',
  settings: '設定',
  settle: '結算',
  covers: '封面圖鑑',
  notfound: '找不到頁面',
}

// 遊戲進行中沒有結算頁
function ToStore() {
  useEffect(() => redirect('/store'), [])
  return null
}

const PAGES: Record<Exclude<View, 'game'>, () => ReactNode> = {
  setup: () => <SetupScreen />,
  store: () => <StorePage />,
  browse: () => <Lazy.BrowsePage />,
  bone: () => <Lazy.BonePage />,
  library: () => <Lazy.LibraryPage />,
  wishlist: () => <Lazy.WishlistPage />,
  cart: () => <Lazy.CartPage />,
  stats: () => <Lazy.StatsPage />,
  rules: () => <Lazy.RulesPage />,
  settings: () => <Lazy.SettingsPage />,
  settle: () => <Lazy.SettlePage />,
  covers: () => <Lazy.CoversPage />,
  notfound: () => <Lazy.NotFoundPage />,
}

// 封面圖鑑、規則與找不到頁面不受階段限制
function viewOf(route: Route, phase: 'setup' | 'playing' | 'ended'): View {
  if (route.name === 'covers' || route.name === 'notfound' || route.name === 'rules') {
    return route.name
  }
  if (phase === 'setup') return 'setup'
  if (phase === 'ended') return 'settle'
  return route.name
}

export function Shell() {
  const { state, gamesById } = useGame()
  const route = useRoute()
  useAchievementToasts()
  const lastPhase = useRef(state.phase)

  // 在規則頁按結算時也要看到結算頁
  useEffect(() => {
    if (state.phase === 'ended' && lastPhase.current !== 'ended') redirect('/settle')
    lastPhase.current = state.phase
  }, [state.phase])

  const view = viewOf(route, state.phase)
  const playing = state.phase === 'playing'
  const bare = view === 'covers' && !playing
  const game = view === 'game' ? gamesById.get(route.params.id) : undefined
  const named =
    game && isVisible(game, state.settings.showAdult) && toDay(game.releaseDate) <= state.today

  let content: ReactNode
  if (view === 'game') content = <Lazy.GameDetailPage key={route.params.id} id={route.params.id} />
  else if (view === 'settle' && playing) content = <ToStore />
  else content = PAGES[view]()

  return (
    <>
      <SkipLink />
      {bare ? null : playing ? <TopBar /> : <SimpleTopBar />}
      {playing && <ErrorBar />}
      {playing && <ExpiredBanner />}
      <Suspense fallback={<main className="page"><p>載入中…</p></main>}>
        {content}
        <RouteEffects
          viewKey={view === 'game' ? `game/${route.params.id}` : view}
          title={named ? game.name : TITLES[view]}
        />
      </Suspense>
      {state.phase !== 'setup' && <NoticeToast />}
    </>
  )
}
