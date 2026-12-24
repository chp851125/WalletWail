import { useEffect, useState, type MouseEvent } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { canGoBack, navigate } from '../app/router.ts'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import { Cover } from '../components/Cover.tsx'
import { PriceHistoryTab } from '../components/priceHistory/PriceHistoryTab.tsx'
import { SeriesTab } from '../components/SeriesTab.tsx'
import { SimilarTab } from '../components/SimilarTab.tsx'
import type { Game } from '../data/types.ts'
import { toDay } from '../engine/calendar.ts'
import { formatDate } from '../lib/format.ts'
import { isVisible } from '../store/visibility.ts'
import { GameInfo } from './GameInfo.tsx'
import { PurchaseArea } from './PurchaseArea.tsx'

const TABS = [
  ['about', '介紹'],
  ['history', '價格歷史'],
  ['series', '同系列'],
  ['similar', '相似遊戲'],
] as const

type Tab = (typeof TABS)[number][0]

function BackLink() {
  const back = (e: MouseEvent) => {
    e.preventDefault()
    if (canGoBack()) window.history.back()
    else navigate('/store')
  }
  return <a className="back-link" href="#/store" onClick={back}>‹ 返回</a>
}

function Detail({ game }: { game: Game }) {
  const [tab, setTab] = useState<Tab>('about')
  return (
    <>
      <div className="detail-top">
        <Cover game={game} size="hero" />
        <div className="detail-side">
          <GameInfo game={game} />
          <PurchaseArea game={game} />
        </div>
      </div>
      <div className="tabs" role="tablist">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="tab-panel" role="tabpanel">
        {tab === 'about' && <p className="description">{game.description}</p>}
        {tab === 'history' && <PriceHistoryTab gameId={game.id} />}
        {tab === 'series' && <SeriesTab game={game} />}
        {tab === 'similar' && <SimilarTab game={game} />}
      </div>
    </>
  )
}

export function GameDetailPage({ id }: { id: string }) {
  const { gamesById } = useGame()
  const { state } = useStoreCtx()
  const game = gamesById.get(id)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  let content
  if (!game) {
    content = (
      <>
        <p>找不到這款遊戲</p>
        <a href="#/store">返回商城</a>
      </>
    )
  } else if (!isVisible(game, state.settings.showAdult)) {
    content = (
      <>
        <p>這款遊戲為成人向內容，請到設定開啟顯示</p>
        <a href="#/settings">前往設定</a>
      </>
    )
  } else if (toDay(game.releaseDate) > state.today) {
    content = (
      <>
        <h1>{game.name}</h1>
        <p>尚未發售，預計 {formatDate(toDay(game.releaseDate))}</p>
      </>
    )
  } else {
    content = <Detail game={game} />
  }

  return (
    <main className="page page-wide">
      <BackLink />
      {content}
    </main>
  )
}
