import type { Game } from '../data/types.ts'
import { compareId } from './visibility.ts'

export function seriesRoot(id: string, gamesById: Map<string, Game>): string {
  const seen = new Set<string>()
  let current = id
  for (;;) {
    seen.add(current)
    const prev = gamesById.get(current)?.prevId
    if (!prev || !gamesById.has(prev) || seen.has(prev)) return current
    current = prev
  }
}

export function seriesMembers(id: string, gamesById: Map<string, Game>): Game[] {
  if (!gamesById.has(id)) return []
  const root = seriesRoot(id, gamesById)
  return [...gamesById.values()]
    .filter((g) => seriesRoot(g.id, gamesById) === root)
    .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate) || compareId(a, b))
}
