import {
  createContext, useCallback, useContext, useMemo, useReducer,
  type Dispatch, type ReactNode,
} from 'react'
import type { Game, Meta } from '../data/types.ts'
import {
  createInitialState, gameReducer, getEnv,
  type Action, type GameEnv, type State,
} from '../game/index.ts'

interface GameContextValue {
  state: State
  dispatch: Dispatch<Action>
  env: GameEnv | null
  games: Game[]
  gamesById: Map<string, Game>
  meta: Meta
}

const GameContext = createContext<GameContextValue | null>(null)

interface Props {
  games: Game[]
  meta: Meta
  children: ReactNode
}

export function GameProvider({ games, meta, children }: Props) {
  const reducer = useCallback(
    (s: State, a: Action) =>
      gameReducer(s, a, s.phase === 'setup' ? { meta } : getEnv(s, games, meta)),
    [games, meta],
  )
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState)
  const gamesById = useMemo(() => new Map(games.map((g) => [g.id, g])), [games])
  // getEnv 只依賴 phase 是否為 setup 與 run 的種子、起始日
  const env = useMemo(
    () => getEnv(state, games, meta),
    [state.phase === 'setup', state.run?.seed, state.run?.startDay, games, meta],
  )
  const value = { state, dispatch, env, games, gamesById, meta }
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame(): GameContextValue {
  const value = useContext(GameContext)
  if (!value) throw new Error('useGame 必須在 GameProvider 內使用')
  return value
}
