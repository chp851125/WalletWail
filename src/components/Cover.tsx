import { useGame } from '../app/GameContext.tsx'
import { COVER_SHOW_TITLE } from '../cover/config.ts'
import { renderCoverSvg } from '../cover/render.ts'
import { toCoverSpec } from '../cover/spec.ts'
import type { Game } from '../data/types.ts'
import { toRoman } from '../lib/format.ts'
import { seriesMembers } from '../store/series.ts'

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
  const svg = renderCoverSvg(toCoverSpec(game, gamesById), { showTitle })
  const badge = seriesBadge(game, gamesById)
  return (
    <div className={`cover cover-${size}`}>
      {/* SVG 字串內的文字皆已 esc，資料只來自本地檔案 */}
      <div className="cover-art" dangerouslySetInnerHTML={{ __html: svg }} />
      {badge && <span className="series-badge">{badge}</span>}
    </div>
  )
}
