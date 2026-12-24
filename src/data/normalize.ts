import type { CoverStyle, EntryType, Game, Meta, SaleBehavior, Tier } from './types.ts'

export function splitTags(value: string): string[] {
  return value
    .split('|')
    .map((t) => t.trim())
    .filter((t) => t !== '')
}

// 無法解析時回傳 null
export function toIsoDate(value: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$|^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(value)
  if (!m) return null
  const [y, mo, d] = [m[1] ?? m[4], m[2] ?? m[5], m[3] ?? m[6]].map(Number)
  const date = new Date(Date.UTC(y, mo - 1, d))
  if (date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null
  return date.toISOString().slice(0, 10)
}

export function toGame(row: string[], meta: Meta): Game {
  const [
    id, name, tagline, description, tags, tier, basePrice, playHours, developer, releaseDate,
    ratingPercent, reviewCount, saleBehavior, motif, color1, color2, color3, style, entryType,
    prevId,
  ] = Array.from({ length: 20 }, (_, i) => (row[i] ?? '').trim())
  return {
    id,
    name,
    tagline,
    description: description.replaceAll('\\n', '\n'), // 資料檔以字面 \n 表示換行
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
