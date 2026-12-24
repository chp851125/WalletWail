import { useMemo } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import type { Game } from '../data/types.ts'
import { similarGames } from '../store/similar.ts'
import { GameCard } from './GameCard.tsx'

export function SimilarTab({ game }: { game: Game }) {
  const { gamesById, meta } = useGame()
  const { games, env, state } = useStoreCtx()
  const items = useMemo(
    () => similarGames({ games, env, state }, game.id, gamesById, meta),
    [games, env, state, game.id, gamesById, meta],
  )
  if (items.length === 0) return <p className="muted">目前沒有相似的遊戲</p>

  return (
    <div className="game-grid">
      {items.map(({ game: g, shared, sameDeveloper }) => (
        <GameCard
          key={g.id}
          game={g}
          note={`${sameDeveloper ? '同開發商 · ' : ''}${shared.slice(0, 3).map((t) => meta.tags[t]).join('、')}`}
        />
      ))}
    </div>
  )
}
