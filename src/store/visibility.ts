import type { Game } from '../data/types.ts'
import type { GameEnv, State } from '../game/index.ts'

export interface StoreCtx {
  games: Game[]
  env: GameEnv
  state: State
}

export const compareId = (a: Game, b: Game) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)

export const isAdult = (game: Game) => game.tags.includes('adult')

export const isVisible = (game: Game, showAdult: boolean) => showAdult || !isAdult(game)

export function visibleGames({ games, env, state }: StoreCtx): Game[] {
  return games.filter(
    (g) =>
      isVisible(g, state.settings.showAdult) && env.pricer.priceOn(g.id, state.today) !== null,
  )
}
