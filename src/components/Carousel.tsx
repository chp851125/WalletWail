import { useEffect, useState } from 'react'
import { useReducedMotion } from '../app/useReducedMotion.ts'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import type { Game } from '../data/types.ts'
import { activeEvents } from '../store/home.ts'
import { Cover } from './Cover.tsx'
import { PriceTag } from './PriceTag.tsx'

const INTERVAL_MS = 6000

export function Carousel({ games }: { games: Game[] }) {
  const events = activeEvents(useStoreCtx())
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const reducedMotion = useReducedMotion()
  const count = games.length
  const current = count > 0 ? index % count : 0
  const paused = hovered || focused || reducedMotion

  useEffect(() => {
    if (paused || count < 2) return
    const timer = setTimeout(() => setIndex((current + 1) % count), INTERVAL_MS)
    return () => clearTimeout(timer)
  }, [current, count, paused])

  if (count === 0) return <p className="muted">目前沒有可展示的遊戲</p>
  const game = games[current]
  const go = (step: number) => setIndex((current + step + count) % count)

  return (
    <div
      className="carousel"
      aria-roledescription="carousel"
      aria-label="特賣輪播"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
      }}
    >
      <div className="carousel-stage">
        <Cover game={game} size="hero" />
        {events.length > 0 && (
          <div className="carousel-events">
            {events.map((e) => (
              <span key={e.zh}>{e.zh}進行中 · 剩 {e.daysLeft} 天</span>
            ))}
          </div>
        )}
        <div className="carousel-info">
          <h3>{game.name}</h3>
          <p>{game.tagline}</p>
          <div className="row">
            <PriceTag game={game} />
            <a className="button-link" href={`#/game/${encodeURIComponent(game.id)}`}>查看</a>
          </div>
        </div>
      </div>
      <div className="carousel-controls">
        <button type="button" aria-label="上一張" onClick={() => go(-1)}>‹</button>
        {games.map((g, i) => (
          <button
            key={g.id}
            type="button"
            className="dot"
            aria-label={`第 ${i + 1} 張：${g.name}`}
            aria-current={i === current}
            onClick={() => setIndex(i)}
          />
        ))}
        <button type="button" aria-label="下一張" onClick={() => go(1)}>›</button>
      </div>
    </div>
  )
}
