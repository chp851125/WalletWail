import type { StoreCtx } from '../store/visibility.ts'
import { useGame } from './GameContext.tsx'

// 只能在開局後使用
export function useStoreCtx(): StoreCtx {
  const { games, env, state } = useGame()
  if (!env) throw new Error('尚未開局')
  return { games, env, state }
}
