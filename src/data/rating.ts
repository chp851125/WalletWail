import type { Meta } from './types.ts'

const UNRATED = '評價不足'

// 在 meta.ratingLevels 中的索引（0 最高）；評價不足回傳 null
export function ratingRank(percent: number, reviews: number, meta: Meta): number | null {
  if (reviews < meta.ratingUnratedBelowReviews) return null
  const index = meta.ratingLevels.findIndex(
    (l) => percent >= l.minPercent && reviews >= l.minReviews,
  )
  return index < 0 ? null : index
}

export function getRatingLevel(percent: number, reviews: number, meta: Meta): string {
  const rank = ratingRank(percent, reviews, meta)
  return rank === null ? UNRATED : meta.ratingLevels[rank].zh
}
