import type { Meta, SaleEvent } from '../data/types.ts'

const MS_PER_DAY = 86_400_000

export interface EventInstance {
  event: SaleEvent
  year: number
  startDay: number
  endDay: number
}

export function toDay(date: string): number {
  const [y, m, d] = date.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / MS_PER_DAY
}

export function fromDay(day: number): string {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10)
}

export function addDays(day: number, count: number): number {
  return day + count
}

export function weekIndex(day: number): number {
  return Math.floor(day / 7)
}

const yearOf = (day: number) => new Date(day * MS_PER_DAY).getUTCFullYear()

// 回傳與 [from, to]（含兩端）有重疊的節日
export function eventInstances(from: number, to: number, meta: Meta): EventInstance[] {
  const result: EventInstance[] = []
  // 從前一年算起，才抓得到跨年的節日
  for (let year = yearOf(from) - 1; year <= yearOf(to); year++) {
    for (const event of meta.events) {
      const endYear = event.end < event.start ? year + 1 : year
      const startDay = toDay(`${year}-${event.start}`)
      const endDay = toDay(`${endYear}-${event.end}`)
      if (startDay <= to && endDay >= from) result.push({ event, year, startDay, endDay })
    }
  }
  return result.sort((a, b) => a.startDay - b.startDay)
}

export function eventsOnDay(day: number, meta: Meta): EventInstance[] {
  return eventInstances(day, day, meta)
}
