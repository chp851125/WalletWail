import { fromDay } from '../engine/calendar.ts'

const parts = (day: number) => fromDay(day).split('-').map(Number)

export function formatMoney(n: number): string {
  return `NT$ ${n.toLocaleString('zh-TW')}`
}

export function formatMD(day: number): string {
  const [, m, d] = parts(day)
  return `${m}/${d}`
}

export function formatDate(day: number): string {
  return parts(day).join('/')
}

export function formatDiscount(d: number): string {
  return `-${d}%`
}
