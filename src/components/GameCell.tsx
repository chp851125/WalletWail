import type { Game } from '../data/types.ts'
import { Cover } from './Cover.tsx'

// 清單列共用：封面縮圖與名稱；結算頁不做連結
export function GameCell({ game, link = true }: { game: Game; link?: boolean }) {
  const content = (
    <>
      <Cover game={game} size="thumb" />
      <span>{game.name}</span>
    </>
  )
  if (!link) return <div className="game-cell game-cell-static">{content}</div>
  return (
    <a className="game-cell" href={`#/game/${encodeURIComponent(game.id)}`}>
      {content}
    </a>
  )
}
