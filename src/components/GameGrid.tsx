import type { Game } from '../data/types.ts'
import { GameCard } from './GameCard.tsx'

interface Props {
  games: Game[]
  showTagline?: boolean
}

export function GameGrid({ games, showTagline }: Props) {
  return (
    <div className="game-grid">
      {games.map((game) => (
        <GameCard key={game.id} game={game} showTagline={showTagline} />
      ))}
    </div>
  )
}
