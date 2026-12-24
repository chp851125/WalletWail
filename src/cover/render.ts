import { hashString, mulberry32 } from '../engine/rng.ts'
import { PROPS } from './art/index.ts'
import { BACKDROPS } from './backdrops.ts'
import { drawEpic, EPICS } from './epic/index.ts'
import { layoutItems, LAYOUTS } from './layouts.ts'
import { STYLES } from './styles/index.ts'
import { drawTitle, pickTitleStyle } from './title.ts'
import type { CoverSpec, Scene } from './types.ts'
import { contrast, esc, hueShift, lighten, luminance, mix, saturate } from './util.ts'

const DETAIL = { E: 0, D: 1, C: 2, B: 3, A: 4 }

const uidOf = (id: string) => `cv-${id.replace(/[^A-Za-z0-9_-]/g, '_')}`

const seeded = (...keys: string[]) => mulberry32(hashString(keys.join('|')))

export interface Motif { backdrop: string; layout: string; props: string[] }

// 3A 主視覺寫成 scene/場景代號，回傳場景代號
export function sceneName(motif: string): string | null {
  const name = motif.startsWith('scene/') ? motif.slice(6) : ''
  return Object.hasOwn(EPICS, name) ? name : null
}

export function parseMotif(motif: string): Motif | null {
  const [backdrop, layout, list = ''] = motif.split('/')
  const props = list.split('+').filter((id) => id !== '')
  const known = Object.hasOwn(BACKDROPS, backdrop) && Object.hasOwn(LAYOUTS, layout ?? '') &&
    props.length > 0 && props.every((id) => Object.hasOwn(PROPS, id))
  return known ? { backdrop, layout, props } : null
}

const FALLBACK: Motif = { backdrop: 'rings', layout: 'solo', props: ['box', 'star'] }

export function buildScene(spec: CoverSpec): Scene {
  const { backdrop, layout, props } = parseMotif(spec.motif) ?? FALLBACK
  const { bg, mid, accent } = spec.palette
  const tones = [bg, mid, accent].sort((a, b) => luminance(a) - luminance(b))
  const rnd = seeded('cover', spec.id)
  const back = BACKDROPS[backdrop]
  // 副色要能從底色跳出來
  let second = mid
  for (let i = 0; i < 6 && contrast(second, bg) < 2; i++) second = luminance(bg) > 0.35 ? mix(second, '#101018', 0.2) : lighten(second, 0.2)
  const warm = hueShift(accent, luminance(accent) > 0.5 ? -32 : 38)
  return {
    back: back.draw(rnd),
    items: layoutItems(layout, props, back.ground, rnd),
    p: spec.palette,
    ink: mix(saturate(tones[0], 0.8), '#08080f', luminance(tones[0]) > 0.08 ? 0.78 : 0.5),
    paper: mix(tones[2], '#fffaf0', 0.82),
    second,
    high: luminance(accent) > 0.5 ? warm : lighten(warm, 0.35),
    detail: DETAIL[spec.tier] ?? 0,
    uid: uidOf(spec.id),
    rnd: seeded('cover-style', spec.id),
  }
}

const cache = new Map<string, string>()

export const clearCoverCache = () => cache.clear()

export function renderCoverSvg(spec: CoverSpec, opts: { showTitle: boolean }): string {
  const key = `${spec.id}:${opts.showTitle}`
  const cached = cache.get(key)
  if (cached !== undefined) return cached
  const scene = sceneName(spec.motif)
  const art = scene
    ? drawEpic(scene, uidOf(spec.id), seeded('cover-epic', spec.id))
    : (spec.style === 'epic' ? STYLES.gloss : STYLES[spec.style] ?? STYLES.flat)(buildScene(spec))
  const title = opts.showTitle
    ? drawTitle(spec.name, pickTitleStyle(spec.tags), { fine: seeded('cover-title', spec.id), p: spec.palette })
    : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" role="img" aria-label="${esc(spec.name)}" preserveAspectRatio="xMidYMid slice"><g stroke-linecap="round" stroke-linejoin="round">${art}</g>${title}</svg>`
  cache.set(key, svg)
  return svg
}
