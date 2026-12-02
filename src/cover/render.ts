import { hashString, mulberry32, rand } from '../engine/rng.ts'
import { applyJanky } from './janky.ts'
import { fallbackMotif } from './motifs/fallback.ts'
import { MOTIFS, V2_MOTIFS } from './motifs/index.ts'
import { tierLayers } from './tiers.ts'
import { drawTitle, pickTitleStyle } from './title.ts'
import type { CoverSpec, DrawCtx, SigValue } from './types.ts'
import { esc, hueShift, lighten, rect } from './util.ts'

export const V2_VARIANTS = 8
export const LEGACY_VARIANTS = 3

// 鹽值是挑過的：讓現有資料的每種新構圖都能用到足夠多種 variant
const VARIANT_SALT = 13

const seeded = (...keys: string[]) => mulberry32(hashString(keys.join('|')))

export const variantCountOf = (motif: string) => (V2_MOTIFS.has(motif) ? V2_VARIANTS : LEGACY_VARIANTS)

// 舊構圖的後綴數字是挑過的：讓現有資料的每種 motif 都能用到全部 variant
export const variantOf = (spec: CoverSpec) =>
  V2_MOTIFS.has(spec.motif)
    ? Math.floor(rand(spec.seriesSeed, 'variant', VARIANT_SALT) * V2_VARIANTS)
    : hashString(`cover-variant-3|${spec.seriesSeed}`) % LEGACY_VARIANTS

export interface CoverResult {
  svg: string
  sig: Record<string, SigValue>
  variant: number
}

const cache = new Map<string, CoverResult>()

export const clearCoverCache = () => cache.clear()

export function renderCover(spec: CoverSpec, opts: { showTitle: boolean }): CoverResult {
  const key = `${spec.id}:${opts.showTitle}`
  const cached = cache.get(key)
  if (cached !== undefined) return cached

  const uid = `cv-${spec.id.replace(/[^A-Za-z0-9_-]/g, '_')}`
  const fine = seeded('cover-fine', spec.id)
  const tier = tierLayers(spec.tier, spec.palette, uid, seeded('cover-tier', spec.id))
  const p = spec.palette
  const v2 = V2_MOTIFS.has(spec.motif)
  const rnd = v2 ? seeded('cover-art-v2', spec.id) : seeded('cover-art', spec.seriesSeed)
  const sig: Record<string, SigValue> = {}
  const variant = variantOf(spec)
  const ctx: DrawCtx = {
    rnd,
    fine,
    r: (min, max) => min + rnd() * (max - min),
    ri: (min, max) => min + Math.floor(rnd() * (max - min + 1)),
    chance: (q) => rnd() < q,
    choice: (arr) => arr[Math.floor(rnd() * arr.length)],
    p,
    p2: { a: hueShift(p.accent, 35), b: hueShift(p.accent, -35), c: lighten(hueShift(p.mid, 60), 0.12) },
    detail: tier.detail,
    variant,
    jank: spec.style === 'janky',
    uid,
    w: 320,
    h: 180,
    sig: (name, value) => { sig[name] = value },
  }
  const motif = Object.hasOwn(MOTIFS, spec.motif) ? MOTIFS[spec.motif] : fallbackMotif
  const art = motif(ctx)
  const body = ctx.jank ? applyJanky(art, ctx) : art
  const tintRnd = seeded('cover-tint', spec.id)
  const tintColor = [ctx.p2.a, ctx.p2.b, p.mid][Math.floor(tintRnd() * 3)]
  const tintOpacity = (0.06 + tintRnd() * 0.12).toFixed(2)
  const tint = tintRnd() < 0.7 ? rect(0, 0, 320, 180, tintColor, `opacity="${tintOpacity}"`) : ''
  const title = opts.showTitle ? drawTitle(spec.name, pickTitleStyle(spec.tags), ctx) : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" role="img" aria-label="${esc(spec.name)}" preserveAspectRatio="xMidYMid slice">${tier.defs}${tier.under}${body}${tier.over}${tint}${title}</svg>`
  const result = { svg, sig, variant }
  cache.set(key, result)
  return result
}

export const renderCoverSvg = (spec: CoverSpec, opts: { showTitle: boolean }) =>
  renderCover(spec, opts).svg
