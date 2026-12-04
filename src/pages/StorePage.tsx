import { useUi } from '../app/UiContext.tsx'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import { Carousel } from '../components/Carousel.tsx'
import { GameCard } from '../components/GameCard.tsx'
import { GameGrid } from '../components/GameGrid.tsx'
import { Section } from '../components/Section.tsx'
import type { Game } from '../data/types.ts'
import { defaultFilters } from '../store/filters.ts'
import {
  bonePicks, dailyPicks, flashToday, heroSlides, newReleases, popular,
} from '../store/home.ts'

function GridOrEmpty({ games, empty, showTagline }: {
  games: Game[]
  empty: string
  showTagline?: boolean
}) {
  if (games.length === 0) return <p className="muted">{empty}</p>
  return <GameGrid games={games} showTagline={showTagline} />
}

export function StorePage() {
  const ctx = useStoreCtx()
  const { setFilters } = useUi()
  const showNewest = () => setFilters({ ...defaultFilters, sort: 'newest' })
  const flash = flashToday(ctx)
  return (
    <main className="page page-wide">
      <div className="hero-row">
        <Section title="特賣輪播">
          <Carousel key={ctx.state.today} games={heroSlides(ctx)} />
        </Section>
        <Section title="今日閃購">
          <div className="flash-list">
            {flash.map((game) => <GameCard key={game.id} game={game} />)}
            {flash.length === 0 && <p className="muted">今天沒有閃購</p>}
          </div>
        </Section>
      </div>
      <Section title="每日推薦">
        <GridOrEmpty games={dailyPicks(ctx)} empty="今天沒有可推薦的遊戲" showTagline />
      </Section>
      <Section title="骨折列表" link={{ href: '#/bone', label: '查看全部' }}>
        <GridOrEmpty games={bonePicks(ctx)} empty="今天沒有骨折遊戲" />
      </Section>
      <Section
        title="新品上架"
        link={{ href: '#/browse', label: '查看全部', onClick: showNewest }}
      >
        <GridOrEmpty games={newReleases(ctx)} empty="最近沒有新品" />
      </Section>
      <Section title="熱門">
        <GridOrEmpty games={popular(ctx)} empty="目前沒有熱門遊戲" />
      </Section>
      <p className="browse-all">
        <a className="button-link" href="#/browse">瀏覽全部遊戲</a>
      </p>
    </main>
  )
}
