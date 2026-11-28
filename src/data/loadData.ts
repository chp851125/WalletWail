import { splitTags, toIsoDate } from './normalize.ts'
import { decodeBytes, parseTable } from './table.ts'
import type { CoverStyle, EntryType, Game, Meta, SaleBehavior, Tier } from './types.ts'

async function fetchData(file: string): Promise<Response> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/${file}`)
  if (!res.ok) throw new Error(`無法讀取 ${file}（HTTP ${res.status}）`)
  return res
}

export async function loadMeta(): Promise<Meta> {
  const res = await fetchData('meta.json')
  return (await res.json()) as Meta
}

function toGame(row: string[], meta: Meta): Game {
  const [
    id, name, tagline, description, tags, tier, basePrice, playHours, developer, releaseDate,
    ratingPercent, reviewCount, saleBehavior, motif, color1, color2, color3, style, entryType,
    prevId,
  ] = Array.from({ length: 20 }, (_, i) => (row[i] ?? '').trim())
  return {
    id,
    name,
    tagline,
    description,
    tags: splitTags(tags).filter((t) => Object.hasOwn(meta.tags, t)),
    tier: tier as Tier,
    basePrice: Number(basePrice),
    playHours: Number(playHours),
    developer,
    releaseDate: toIsoDate(releaseDate) ?? releaseDate,
    ratingPercent: Number(ratingPercent),
    reviewCount: Number(reviewCount),
    saleBehavior: saleBehavior as SaleBehavior,
    motif,
    color1,
    color2,
    color3,
    style: style as CoverStyle,
    entryType: entryType as EntryType,
    prevId,
  }
}

export async function loadGames(meta?: Meta): Promise<Game[]> {
  const [res, m] = await Promise.all([fetchData('games.tsv'), meta ?? loadMeta()])
  const rows = parseTable(decodeBytes(await res.arrayBuffer()))
  return rows.slice(1).map((row) => toGame(row, m))
}
