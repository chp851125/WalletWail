import { hashString, mulberry32 } from '../engine/rng.ts'
import { applyJanky } from './janky.ts'
import { fallbackMotif } from './motifs/fallback.ts'
import { MOTIFS } from './motifs/index.ts'
import { tierLayers } from './tiers.ts'
import { drawTitle, pickTitleStyle } from './title.ts'
import type { CoverSpec, DrawCtx } from './types.ts'
import { esc } from './util.ts'

export const VARIANTS = 3

const seeded = (...keys: string[]) => mulberry32(hashString(keys.join('|')))

// 後綴數字是挑過的：讓現有資料的每種 motif 都能用到全部 variant
export const variantOf = (spec: CoverSpec) =>
  hashString(`cover-variant-3|${spec.seriesSeed}`) % VARIANTS

const cache = new Map<string, string>()

export const clearCoverCache = () => cache.clear()

export function renderCoverSvg(spec: CoverSpec, opts: { showTitle: boolean }): string {
  const key = `${spec.id}:${opts.showTitle}`
  const cached = cache.get(key)
  if (cached !== undefined) return cached

  const uid = `cv-${spec.id.replace(/[^A-Za-z0-9_-]/g, '_')}`
  const fine = seeded('cover-fine', spec.id)
  const tier = tierLayers(spec.tier, spec.palette, uid, seeded('cover-tier', spec.id))
  const ctx: DrawCtx = {
    rnd: seeded('cover-art', spec.seriesSeed),
    fine,
    p: spec.palette,
    detail: tier.detail,
    variant: variantOf(spec),
    jank: spec.style === 'janky',
    uid,
    w: 320,
    h: 180,
  }
  const motif = Object.hasOwn(MOTIFS, spec.motif) ? MOTIFS[spec.motif] : fallbackMotif
  const art = motif(ctx)
  const body = ctx.jank ? applyJanky(art, ctx) : art
  const title = opts.showTitle ? drawTitle(spec.name, pickTitleStyle(spec.tags), ctx) : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" role="img" aria-label="${esc(spec.name)}" preserveAspectRatio="xMidYMid slice">${tier.defs}${tier.under}${body}${tier.over}${title}</svg>`
  cache.set(key, svg)
  return svg
}
