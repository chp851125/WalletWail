import { useGame } from '../app/GameContext.tsx'
import type { Game } from '../data/types.ts'
import { toDay } from '../engine/calendar.ts'
import { isOwned } from '../game/index.ts'
import { formatDate } from '../lib/format.ts'
import { relationLabel } from '../store/detail.ts'
import { seriesMembers } from '../store/series.ts'
import { isVisible } from '../store/visibility.ts'
import { Cover } from './Cover.tsx'

export function SeriesTab({ game }: { game: Game }) {
  const { state, gamesById } = useGame()
  const members = seriesMembers(game.id, gamesById)
    .filter((g) => isVisible(g, state.settings.showAdult))
  if (members.length <= 1) return <p className="muted">這款遊戲沒有系列作品</p>

  return (
    <div className="game-grid">
      {members.map((g) => {
        const released = toDay(g.releaseDate) <= state.today
        const current = g.id === game.id
        const label = relationLabel(g)
        const body = (
          <>
            <div className="game-card-cover">
              <Cover game={g} size="card" />
              {isOwned(state, g.id) && <span className="owned-badge">已擁有</span>}
            </div>
            <div className="game-card-body">
              <span className="game-card-name">{g.name}</span>
              {label && <span className="tier-badge">{label}</span>}
              <span className="muted">
                {released ? '發售日' : '尚未發售，預計'} {formatDate(toDay(g.releaseDate))}
              </span>
              {current && <span className="current-badge">目前這款</span>}
            </div>
          </>
        )
        if (current || !released) {
          const kind = released ? 'series-current' : 'series-unreleased'
          return <div key={g.id} className={`game-card ${kind}`}>{body}</div>
        }
        return (
          <a key={g.id} className="game-card" href={`#/game/${encodeURIComponent(g.id)}`}>
            {body}
          </a>
        )
      })}
    </div>
  )
}
