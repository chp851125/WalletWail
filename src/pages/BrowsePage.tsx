import { useMemo, useState } from 'react'
import { useUi } from '../app/UiContext.tsx'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import { GameGrid } from '../components/GameGrid.tsx'
import { queryGames } from '../store/filters.ts'
import { FilterPanel } from './FilterPanel.tsx'

const PAGE_SIZE = 24

export function BrowsePage() {
  const ctx = useStoreCtx()
  const { filters } = useUi()
  const [open, setOpen] = useState(false)
  // 篩選條件一變就回到第一頁
  const [page, setPage] = useState({ filters, count: PAGE_SIZE })
  const count = page.filters === filters ? page.count : PAGE_SIZE
  const { showAdult } = ctx.state.settings

  const items = useMemo(() => {
    // 成人向關閉時，先前選的成人向標籤不生效
    const tags = showAdult ? filters.tags : filters.tags.filter((t) => t !== 'adult')
    return queryGames(ctx, { ...filters, tags })
  }, [filters, ctx.env, ctx.state.today, ctx.state.purchases, showAdult])

  return (
    <main className="page page-wide">
      <h1>全部遊戲</h1>
      <div className="browse">
        <aside className={open ? 'browse-filters open' : 'browse-filters'}>
          <button
            type="button"
            className="filter-toggle"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? '收合篩選條件' : '展開篩選條件'}
          </button>
          <FilterPanel />
        </aside>
        <div>
          <p>共 {items.length} 款</p>
          {items.length === 0 && <p className="muted">沒有符合條件的遊戲</p>}
          <GameGrid games={items.slice(0, count).map((i) => i.game)} />
          {items.length > count && (
            <p className="browse-all">
              <button type="button" onClick={() => setPage({ filters, count: count + PAGE_SIZE })}>
                顯示更多
              </button>
            </p>
          )}
        </div>
      </div>
    </main>
  )
}
