import { lazy, Suspense } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { COVER_SHOW_TITLE } from '../cover/config.ts'
import type { Game } from '../data/types.ts'
import { toRoman } from '../lib/format.ts'
import { seriesMembers } from '../store/series.ts'

// 封面繪圖程式佔打包體積大宗，開局畫面用不到
const CoverArt = lazy(async () => ({ default: (await import('./CoverArt.tsx')).CoverArt }))

interface Props {
  game: Game
  size: 'card' | 'hero' | 'thumb'
  showTitle?: boolean
}

function seriesBadge(game: Game, gamesById: Map<string, Game>): string | null {
  if (game.entryType === 'spinoff') return '外傳'
  if (game.entryType !== 'sequel') return null
  const index = seriesMembers(game.id, gamesById).findIndex((g) => g.id === game.id)
  return index > 0 ? toRoman(index + 1) : null
}

export function Cover({ game, size, showTitle = COVER_SHOW_TITLE }: Props) {
  const { gamesById } = useGame()
  const badge = seriesBadge(game, gamesById)
  // 卡片與縮圖旁已有文字名稱
  return (
    <div className={`cover cover-${size}`} aria-hidden={size !== 'hero' || undefined}>
      <Suspense fallback={<div className="cover-art" />}>
        <CoverArt game={game} showTitle={showTitle} />
      </Suspense>
      {badge && <span className="series-badge">{badge}</span>}
    </div>
  )
}
