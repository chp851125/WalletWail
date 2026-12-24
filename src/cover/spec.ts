import type { Game } from '../data/types.ts'
import type { CoverSpec } from './types.ts'

export const toCoverSpec = (game: Game): CoverSpec => ({
  id: game.id,
  name: game.name,
  motif: game.motif,
  palette: { bg: game.color1, mid: game.color2, accent: game.color3 },
  style: game.style,
  tier: game.tier,
  tags: game.tags,
})
