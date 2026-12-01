import type { CoverStyle, Tier } from '../data/types.ts'

export type Palette = { bg: string; mid: string; accent: string }

export type Detail = 0 | 1 | 2 | 3 | 4

export type DrawCtx = {
  rnd: () => number // 構圖主體（同系列共用種子）
  fine: () => number // 雜點與擾動（各遊戲自己的種子）
  p: Palette
  detail: Detail
  variant: number
  jank: boolean
  uid: string
  w: 320
  h: 180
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
