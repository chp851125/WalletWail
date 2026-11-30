import type { Game, Meta } from '../data/types.ts'
import { createEnv, type GameEnv, type State } from './types.ts'

const cache = new Map<string, GameEnv>()

export function getEnv(state: State, games: Game[], meta: Meta): GameEnv | null {
  if (state.phase === 'setup' || !state.run) return null
  const { seed, startDay } = state.run
  const key = `${seed}|${startDay}`
  let env = cache.get(key)
  if (!env) cache.set(key, (env = createEnv(games, meta, seed, startDay)))
  return env
}
