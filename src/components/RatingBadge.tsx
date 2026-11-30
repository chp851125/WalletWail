import { useGame } from '../app/GameContext.tsx'
import { getRatingLevel, ratingRank } from '../data/rating.ts'
import type { Game } from '../data/types.ts'

const TONES: Record<string, string> = {
  overwhelmingly_positive: 'great',
  very_positive: 'great',
  positive: 'great',
  mostly_positive: 'good',
  mixed: 'mixed',
  mostly_negative: 'bad',
  overwhelmingly_negative: 'bad',
}

interface Props {
  game: Game
  showDetail?: boolean
}

export function RatingBadge({ game, showDetail = false }: Props) {
  const { meta } = useGame()
  const { ratingPercent, reviewCount } = game
  const rank = ratingRank(ratingPercent, reviewCount, meta)
  const tone = rank === null ? 'none' : TONES[meta.ratingLevels[rank].id]
  return (
    <span className={`rating rating-${tone}`}>
      {getRatingLevel(ratingPercent, reviewCount, meta)}
      {showDetail && (
        <span className="muted">
          {' '}
          {ratingPercent}%（{reviewCount.toLocaleString('zh-TW')} 則）
        </span>
      )}
    </span>
  )
}
