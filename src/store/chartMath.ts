import { fromDay } from '../engine/calendar.ts'

export interface Padding {
  top: number
  right: number
  bottom: number
  left: number
}

export interface ScaleOpts {
  fromDay: number
  toDay: number
  basePrice: number
  width: number
  height: number
  padding: Padding
}

export interface Tick {
  day: number
  label: string
}

const TOP_MARGIN = 1.05

export function makeScale(o: ScaleOpts) {
  const { fromDay: from, toDay: to, basePrice, width, height, padding: p } = o
  const innerW = width - p.left - p.right
  const innerH = height - p.top - p.bottom
  const span = Math.max(1, to - from)
  const maxPrice = basePrice * TOP_MARGIN
  const x = (day: number) => p.left + ((day - from) / span) * innerW
  const y = (price: number) => p.top + innerH - (price / maxPrice) * innerH
  const dayAt = (px: number) => {
    const day = Math.round(from + ((px - p.left) / innerW) * span)
    return Math.min(to, Math.max(from, day))
  }
  return { x, y, dayAt, niceTicks: niceTicks(basePrice), maxPrice, innerW, innerH }
}

export type Scale = ReturnType<typeof makeScale>

// 0 到原價之間約 3–5 條格線，間隔取 1/2/5 × 10^n
export function niceTicks(basePrice: number): number[] {
  const rough = basePrice / 4
  const mag = 10 ** Math.floor(Math.log10(Math.max(1, rough)))
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= rough) ?? mag * 10
  const ticks: number[] = []
  for (let v = 0; v <= basePrice; v += step) ticks.push(v)
  return ticks
}

export function nearestIndex(days: number[], px: number, scale: Scale): number {
  if (days.length === 0) return -1
  const target = scale.dayAt(px)
  let best = 0
  for (let i = 1; i < days.length; i++) {
    if (Math.abs(days[i] - target) < Math.abs(days[best] - target)) best = i
  }
  return best
}

// 階梯線：價格變動時先水平走到該日再垂直
export function stepPath(days: number[], prices: number[], scale: Scale): string {
  if (days.length === 0) return ''
  const fmt = (n: number) => Math.round(n * 10) / 10
  let d = `M${fmt(scale.x(days[0]))} ${fmt(scale.y(prices[0]))}`
  for (let i = 1; i < days.length; i++) {
    if (prices[i] !== prices[i - 1]) d += `H${fmt(scale.x(days[i]))}V${fmt(scale.y(prices[i]))}`
  }
  return `${d}H${fmt(scale.x(days[days.length - 1]))}`
}

const MAX_TICKS = 8
const STEPS = [1, 2, 5, 10, 15, 20, 30]

export function xTicks(from: number, to: number): Tick[] {
  const span = to - from + 1
  if (span > 90) {
    const months: Tick[] = []
    for (let day = from; day <= to; day++) {
      const [, m, d] = fromDay(day).split('-').map(Number)
      if (d === 1) months.push({ day, label: `${m}月` })
    }
    const skip = Math.ceil(months.length / MAX_TICKS)
    return months.filter((_, i) => i % skip === 0)
  }
  const step = STEPS.find((s) => Math.ceil(span / s) <= MAX_TICKS) ?? 30
  const ticks: Tick[] = []
  for (let day = from; day <= to; day += step) {
    const [, m, d] = fromDay(day).split('-').map(Number)
    ticks.push({ day, label: `${m}/${d}` })
  }
  return ticks
}

// 估算 SVG 文字寬度：全形算 1 個字級，其餘約 0.6
export function textWidth(text: string, size: number): number {
  let units = 0
  for (const ch of text) units += ch.charCodeAt(0) > 0x2e7f ? 1 : 0.6
  return units * size
}

export function markAnchor(x: number, labelWidth: number, width: number): 'start' | 'middle' | 'end' {
  if (x + labelWidth / 2 > width) return 'end'
  return x - labelWidth / 2 < 0 ? 'start' : 'middle'
}

export function eventNamesOn(
  bands: { zh: string; startDay: number; endDay: number }[],
  day: number,
): string[] {
  return bands.filter((b) => day >= b.startDay && day <= b.endDay).map((b) => b.zh)
}

// 第 1..count 天的刻度，間隔取 1/2/5 × 10^n
export function dayNumberTicks(count: number, max = 8): number[] {
  const rough = Math.max(1, count / max)
  const mag = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= rough) ?? mag * 10
  const ticks = [1]
  for (let n = step; n <= count; n += step) if (n > 1) ticks.push(n)
  return ticks
}
