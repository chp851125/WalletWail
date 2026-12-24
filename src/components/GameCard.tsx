import { useStoreCtx } from '../app/useStoreCtx.ts'
import type { Game } from '../data/types.ts'
import { isOwned } from '../game/index.ts'
import { Cover } from './Cover.tsx'
import { PriceTag } from './PriceTag.tsx'
import { RatingBadge } from './RatingBadge.tsx'

interface Props {
  game: Game
  showTagline?: boolean
  note?: string
}

export function GameCard({ game, showTagline = false, note }: Props) {
  const { env, state } = useStoreCtx()
  return (
    <a className="game-card" href={`#/game/${encodeURIComponent(game.id)}`}>
      <div className="game-card-cover">
        <Cover game={game} size="card" />
        {isOwned(state, game.id) && <span className="owned-badge">已擁有</span>}
      </div>
      <div className="game-card-body">
        <span className="game-card-name">{game.name}</span>
        <RatingBadge game={game} />
        <PriceTag game={game} />
        {env.pricer.isHistoricalLow(game.id, state.today) && (
          <span className="low-badge">史低</span>
        )}
        {showTagline && <span className="muted">{game.tagline}</span>}
        {note && <span className="muted">{note}</span>}
      </div>
    </a>
  )
}
