import type { CoverStyle, Tier } from '../data/types.ts'
import type { Rnd } from './backdrops.ts'
import type { Item } from './layouts.ts'
import type { Shape } from './shapes.ts'

export type Palette = { bg: string; mid: string; accent: string }

export interface CoverSpec {
  id: string
  name: string
  motif: string // 背景/構圖/物件+物件，或 scene/場景代號
  palette: Palette
  style: CoverStyle
  tier: Tier
  tags: string[]
}

export interface Scene {
  back: Shape[]
  items: Item[]
  p: Palette
  ink: string
  paper: string
  second: string
  high: string
  detail: number // E 0 … A 4
  uid: string
  rnd: Rnd
}

export type StyleFn = (s: Scene) => string
