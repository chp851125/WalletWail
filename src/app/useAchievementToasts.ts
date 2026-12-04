import { useEffect, useRef } from 'react'
import { diffUnlocked, type Achievement } from '../store/achievements.ts'
import { useGame } from './GameContext.tsx'
import { useAchievements } from './useAchievements.ts'
import { useUi } from './UiContext.tsx'

const MAX_LISTED = 2

export function useAchievementToasts() {
  const { state } = useGame()
  const { showNotice } = useUi()
  const list = useAchievements()
  const previous = useRef<Achievement[] | null>(null)

  useEffect(() => {
    if (state.phase !== 'playing' || !list) {
      previous.current = null
      return
    }
    const before = previous.current
    previous.current = list
    if (!before) return
    const unlocked = diffUnlocked(before, list)
    if (unlocked.length === 0) return
    const text =
      unlocked.length > MAX_LISTED
        ? `解鎖了 ${unlocked.length} 項成就`
        : `解鎖成就：${unlocked.map((a) => `${a.zh} · ${a.tierName}`).join('、')}`
    showNotice(text, 'success')
  }, [list, state.phase, showNotice])
}
