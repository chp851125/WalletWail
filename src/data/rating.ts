import type { Meta } from './types.ts'

const UNRATED = '評價不足'

export function getRatingLevel(percent: number, reviews: number, meta: Meta): string {
  if (reviews < meta.ratingUnratedBelowReviews) return UNRATED
  const level = meta.ratingLevels.find(
    (l) => percent >= l.minPercent && reviews >= l.minReviews,
  )
  return level?.zh ?? UNRATED
}
