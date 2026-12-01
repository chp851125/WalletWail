import type { Game } from '../data/types.ts'
import { Cover } from './Cover.tsx'

// 清單列共用：封面縮圖與名稱連結
export function GameCell({ game }: { game: Game }) {
  return (
    <a className="game-cell" href={`#/game/${encodeURIComponent(game.id)}`}>
      <Cover game={game} size="thumb" />
      <span>{game.name}</span>
    </a>
  )
}
