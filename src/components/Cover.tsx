import type { Game } from '../data/types.ts'

interface Props {
  game: Game
  size: 'card' | 'hero' | 'thumb'
}

export function Cover({ game, size }: Props) {
  return (
    <div className={`cover cover-${size}`}>
      <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="160" height="90" fill={game.color1} />
        <circle cx="116" cy="30" r="20" fill={game.color2} />
        <polygon points="20,90 70,34 120,90" fill={game.color3} />
      </svg>
      <div className="cover-label">
        <span className="cover-name">{game.name}</span>
        <span className="cover-tier">{game.tier}</span>
      </div>
    </div>
  )
}
