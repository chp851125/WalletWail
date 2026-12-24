import type { CoverStyle } from '../../data/types.ts'
import type { StyleFn } from '../types.ts'
import { deco, glass, gloss, neon, noir, pixel, sticker, stitch, swiss, vapor } from './light.ts'
import { crayon, cut, flat, ink, janky, line_, riso, ukiyo, wood } from './print.ts'

export const STYLES: Record<Exclude<CoverStyle, 'epic'>, StyleFn> = {
  flat, ink, line: line_, cut, riso, pixel, stitch, glass, wood, neon,
  crayon, noir, deco, gloss, sticker, ukiyo, swiss, vapor, janky,
}
