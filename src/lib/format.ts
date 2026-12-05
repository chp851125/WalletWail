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

export const VERDICT_TEXT = {
  earlier: '早買賺到',
  later: '晚買更划算',
  same: '持平',
} as const

const ROMAN: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]

export function toRoman(value: number): string {
  let rest = value
  let out = ''
  for (const [amount, symbol] of ROMAN) {
    while (rest >= amount) {
      out += symbol
      rest -= amount
    }
  }
  return out
}

export function formatMoneyShort(n: number): string {
  return n.toLocaleString('zh-TW')
}
