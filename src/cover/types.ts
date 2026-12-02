import type { CoverStyle, Tier } from '../data/types.ts'

export type Palette = { bg: string; mid: string; accent: string }

export type Detail = 0 | 1 | 2 | 3 | 4

export type SigValue = string | number | boolean

export type DrawCtx = {
  rnd: () => number // 新構圖：各遊戲自己的種子；舊構圖：同系列共用
  fine: () => number // 雜點與擾動（各遊戲自己的種子）
  r: (min: number, max: number) => number
  ri: (min: number, max: number) => number // 含兩端
  chance: (p: number) => boolean
  choice: <T>(arr: readonly T[]) => T
  p: Palette
  p2: { a: string; b: string; c: string } // 由 palette 衍生的輔助色
  detail: Detail
  variant: number // 場景：新構圖 0–7（同系列共用）；舊構圖 0–2
  jank: boolean
  uid: string
  w: 320
  h: 180
  sig: (name: string, value: SigValue) => void
}

export type MotifFn = (c: DrawCtx) => string

export interface CoverSpec {
  id: string
  name: string
  motif: string
  palette: Palette
  style: CoverStyle
  tier: Tier
  tags: string[]
  seriesSeed: string
}
