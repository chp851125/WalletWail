import { useState } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { Cover } from '../components/Cover.tsx'
import { isVisible } from '../store/visibility.ts'

const PAGE_SIZE = 30
const NO_FILTER = { motif: '', tier: '', style: '' }

export function CoverGallery() {
  const { games, meta, state } = useGame()
  const [filter, setFilter] = useState(NO_FILTER)
  const [page, setPage] = useState(0)
  const list = games.filter(
    (g) =>
      isVisible(g, state.settings.showAdult) &&
      (!filter.motif || g.motif === filter.motif) &&
      (!filter.tier || g.tier === filter.tier) &&
      (!filter.style || g.style === filter.style),
  )
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const current = Math.min(page, pages - 1)
  const options: Record<keyof typeof NO_FILTER, [string, string][]> = {
    motif: Object.entries(meta.motifs).map(([id, zh]) => [id, `${zh}（${id}）`]),
    tier: Object.keys(meta.tiers).map((t) => [t, t]),
    style: [['normal', 'normal'], ['janky', 'janky']],
  }

  return (
    <>
      <div className="row cover-filters">
        {(['motif', 'tier', 'style'] as const).map((key) => (
          <label key={key}>
            {key}{' '}
            <select
              value={filter[key]}
              onChange={(e) => {
                setFilter({ ...filter, [key]: e.target.value })
                setPage(0)
              }}
            >
              <option value="">全部</option>
              {options[key].map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </label>
        ))}
        <span>共 {list.length} 款</span>
      </div>
      <div className="cover-grid">
        {list.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE).map((g) => (
          <figure key={g.id}>
            <Cover game={g} size="card" />
            <figcaption>{g.id} · {g.name} · {g.motif}</figcaption>
          </figure>
        ))}
      </div>
      <div className="row cover-pager">
        <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)}>上一頁</button>
        <span>{current + 1} / {pages}</span>
        <button type="button" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>下一頁</button>
      </div>
    </>
  )
}
