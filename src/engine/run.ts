import type { Meta } from '../data/types.ts'
import { eventInstances, toDay } from './calendar.ts'
import { rand } from './rng.ts'

const FIRST_START = '2026-01-01'
const LAST_START = '2026-12-31'

export interface RunConfig {
  seed: string
  days: number | null
  startDay: number
}

export function createRunConfig(seed: string, days: number | null, meta: Meta): RunConfig {
  const first = toDay(FIRST_START)
  const all = Array.from({ length: toDay(LAST_START) - first + 1 }, (_, i) => first + i)
  const { guaranteeLargeEventIfDaysAtLeast } = meta.runLength
  const filtered =
    days === null
      ? all
      : all.filter((start) => {
          const events = eventInstances(start, start + days - 1, meta)
          if (events.length === 0) return false
          return (
            days < guaranteeLargeEventIfDaysAtLeast ||
            events.some((e) => e.event.scale === 'large')
          )
        })
  const candidates = filtered.length > 0 ? filtered : all
  const startDay = candidates[Math.floor(rand(seed, 'start') * candidates.length)]
  return { seed, days, startDay }
}
