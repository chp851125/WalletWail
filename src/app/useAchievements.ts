import { useMemo } from 'react'
import { evaluateAchievements, type Achievement } from '../store/achievements.ts'
import { useGame } from './GameContext.tsx'

// 未開局回傳 null
export function useAchievements(): Achievement[] | null {
  const { games, env, state } = useGame()
  return useMemo(
    () => (env ? evaluateAchievements({ games, env, state }) : null),
    [games, env, state.purchases, state.today, state.wishlist, state.phase],
  )
}
