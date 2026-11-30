import { useGame } from '../app/GameContext.tsx'
import { navigate } from '../app/router.ts'
import { useUi } from '../app/UiContext.tsx'
import { RatingBadge } from '../components/RatingBadge.tsx'
import type { Game } from '../data/types.ts'
import { toDay } from '../engine/calendar.ts'
import { formatDate } from '../lib/format.ts'
import { relationLabel } from '../store/detail.ts'
import { defaultFilters } from '../store/filters.ts'
import { isVisible } from '../store/visibility.ts'

export function GameInfo({ game }: { game: Game }) {
  const { state, meta, gamesById } = useGame()
  const { setFilters } = useUi()
  const relation = relationLabel(game)
  const prev = gamesById.get(game.prevId)

  const browseTag = (tag: string) => {
    setFilters({ ...defaultFilters, tags: [tag] })
    navigate('/browse')
  }

  return (
    <>
      <h1>{game.name}</h1>
      <p>{game.tagline}</p>
      <RatingBadge game={game} showDetail />
      <span className="muted">
        發售日 {formatDate(toDay(game.releaseDate))} · 開發商 {game.developer}
      </span>
      <span className="tier-badge">{meta.tiers[game.tier]}</span>
      <div className="row">
        {game.tags.map((tag) => (
          <button key={tag} type="button" className="tag" onClick={() => browseTag(tag)}>
            {meta.tags[tag]}
          </button>
        ))}
      </div>
      {relation && prev && isVisible(prev, state.settings.showAdult) && (
        <span>
          {relation}：
          <a href={`#/game/${encodeURIComponent(prev.id)}`}>{prev.name}</a>
        </span>
      )}
    </>
  )
}
