import type { Meta } from '../data/types.ts'
import { eventInstances, toDay } from './calendar.ts'
import { rand } from './rng.ts'

export interface RunConfig {
  seed: string
  days: number | null
  startDay: number
}

export function createRunConfig(seed: string, days: number | null, meta: Meta): RunConfig {
  const [first, last] = meta.pricing.startDateRange.map(toDay)
  const all = Array.from({ length: last - first + 1 }, (_, i) => first + i)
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
