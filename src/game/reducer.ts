import type { Meta } from '../data/types.ts'
import { parseSeedCode } from '../engine/rng.ts'
import { createRunConfig } from '../engine/run.ts'
import { fail, succeed } from './errors.ts'
import { dayIndex } from './selectors.ts'
import { shopReducer } from './shop.ts'
import type { Action, GameEnv, State } from './types.ts'

// 開局前還沒有 pricer，只需傳 { meta }
export type ReducerEnv = GameEnv | Pick<GameEnv, 'meta'>

export function createInitialState(): State {
  return {
    phase: 'setup',
    run: null,
    today: 0,
    expired: false,
    wallet: null,
    cart: [],
    wishlist: [],
    purchases: [],
    played: [],
    settings: { showAdult: false },
    lastError: null,
  }
}

const isIntIn = (value: number | undefined, min: number, max = Infinity): value is number =>
  value !== undefined && Number.isInteger(value) && value >= min && value <= max

function startRun(state: State, action: Extract<Action, { type: 'START_RUN' }>, meta: Meta): State {
  const { days, mode } = action
  const { modes, runLength } = meta
  const seed = parseSeedCode(action.seed)
  if (!seed) return fail(state, 'INVALID_SEED')
  if (days !== null && !isIntIn(days, runLength.minDays)) return fail(state, 'INVALID_DAYS')

  let wallet: number | null = null
  let limitCount: number | undefined
  if (mode === 'custom') {
    const { minMoney, maxMoney } = modes.custom
    if (!isIntIn(action.money, minMoney, maxMoney)) return fail(state, 'INVALID_MONEY')
    wallet = action.money
  } else if (mode === 'default') {
    wallet = modes.default.startMoney
  } else if (mode === 'limited') {
    const { defaultCount, minCount, maxCount, startMoney } = modes.limited
    limitCount = action.limitCount ?? defaultCount
    if (!isIntIn(limitCount, minCount, maxCount)) return fail(state, 'INVALID_LIMIT')
    wallet = startMoney
  }

  const { startDay } = createRunConfig(seed, days, meta)
  return succeed(createInitialState(), {
    phase: 'playing',
    run: {
      seed, days, startDay, mode,
      startMoney: wallet,
      initialDays: days,
      ...(limitCount !== undefined && { limitCount }),
    },
    today: startDay,
    wallet,
    settings: state.settings,
  })
}

export function gameReducer(state: State, action: Action, env: ReducerEnv | null): State {
  if (action.type === 'SET_SHOW_ADULT') {
    return succeed(state, { settings: { ...state.settings, showAdult: action.value } })
  }
  if (action.type === 'CLEAR_ERROR') return succeed(state)
  const reset =() => succeed(createInitialState(), { settings: state.settings })

  if (state.phase === 'setup') {
    if (action.type !== 'START_RUN') return fail(state, 'INVALID_PHASE')
    return env ? startRun(state, action, env.meta) : fail(state, 'NO_ENV')
  }
  if (state.phase === 'ended') {
    return action.type === 'RESET' ? reset() : fail(state, 'INVALID_PHASE')
  }

  const run = state.run!
  switch (action.type) {
    case 'START_RUN':
      return fail(state, 'INVALID_PHASE')
    case 'RESET':
      return reset()
    case 'SETTLE':
      return succeed(state, { phase: 'ended', settledDay: state.today })
    case 'NEXT_DAY':
      if (state.expired) return fail(state, 'RUN_EXPIRED')
      if (run.days !== null && dayIndex(state) >= run.days) {
        return succeed(state, { expired: true })
      }
      return succeed(state, { today: state.today + 1 })
    case 'EXTEND_RUN':
      if (!state.expired || run.days === null) return fail(state, 'NOT_EXPIRED')
      if (!env) return fail(state, 'NO_ENV')
      if (!env.meta.runLength.extendOptions.includes(action.days)) {
        return fail(state, 'INVALID_EXTEND')
      }
      return succeed(state, {
        run: { ...run, days: run.days + action.days },
        expired: false,
        today: state.today + 1,
      })
    default:
      return env && 'pricer' in env ? shopReducer(state, action, env) : fail(state, 'NO_ENV')
  }
}
