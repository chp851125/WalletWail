import { useGame } from '../app/GameContext.tsx'
import { renderCoverSvg } from '../cover/render.ts'
import { toCoverSpec } from '../cover/spec.ts'
import type { Game } from '../data/types.ts'

export function CoverArt({ game, showTitle }: { game: Game; showTitle: boolean }) {
  const { gamesById } = useGame()
  const svg = renderCoverSvg(toCoverSpec(game, gamesById), { showTitle })
  // SVG 字串內的文字皆已 esc，資料只來自本地檔案
  return <div className="cover-art" dangerouslySetInnerHTML={{ __html: svg }} />
}
