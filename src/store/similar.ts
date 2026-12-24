import type { Game, Meta } from '../data/types.ts'
import { seriesRoot } from './series.ts'
import { compareId, visibleGames, type StoreCtx } from './visibility.ts'

export interface SimilarItem {
  game: Game
  shared: string[] // 共同標籤，越少見越前面
  sameDeveloper: boolean
}

const TIERS = 'ABCDE'

// 標籤越少見權重越高，避免只因為都有「休閒」就被當成相似
function tagWeights(games: Game[], meta: Meta): (tag: string) => number {
  const counts = new Map<string, number>()
  for (const g of games) for (const t of new Set(g.tags)) counts.set(t, (counts.get(t) ?? 0) + 1)
  const { genreTags, genreBoost } = meta.similarGames
  return (tag) => Math.log((games.length + 1) / (counts.get(tag) ?? 1)) * (genreTags.includes(tag) ? genreBoost : 1)
}

export function similarGames(ctx: StoreCtx, id: string, gamesById: Map<string, Game>, meta: Meta): SimilarItem[] {
  const base = gamesById.get(id)
  if (!base) return []
  const { count, developerBonus, tierBonus, minScore } = meta.similarGames
  const weight = tagWeights(ctx.games, meta)
  const norm = (g: Game) => Math.sqrt(g.tags.reduce((sum, t) => sum + weight(t) ** 2, 0))
  const root = seriesRoot(id, gamesById)
  return visibleGames(ctx)
    .filter((g) => seriesRoot(g.id, gamesById) !== root)
    .map((game) => {
      const shared = game.tags.filter((t) => base.tags.includes(t)).sort((a, b) => weight(b) - weight(a))
      const overlap = shared.reduce((sum, t) => sum + weight(t) ** 2, 0) / (norm(base) * norm(game) || 1)
      const sameDeveloper = game.developer === base.developer
      const closeness = 1 - Math.abs(TIERS.indexOf(game.tier) - TIERS.indexOf(base.tier)) / 4
      const score = overlap + (sameDeveloper ? developerBonus : 0) + closeness * tierBonus
      return { game, shared, sameDeveloper, overlap, score }
    })
    .filter((x) => x.shared.length > 0 && x.overlap >= minScore)
    .sort((a, b) => b.score - a.score || compareId(a.game, b.game))
    .slice(0, count)
    .map(({ game, shared, sameDeveloper }) => ({ game, shared, sameDeveloper }))
}
