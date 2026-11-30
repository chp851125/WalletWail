import {
  createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction,
} from 'react'
import { defaultFilters, type BrowseFilters } from '../store/filters.ts'
import { useGame } from './GameContext.tsx'

interface UiContextValue {
  filters: BrowseFilters
  setFilters: Dispatch<SetStateAction<BrowseFilters>>
}

const UiContext = createContext<UiContextValue | null>(null)

export function UiProvider({ children }: { children: ReactNode }) {
  const { state } = useGame()
  const [filters, setFilters] = useState(defaultFilters)
  // 回到開局畫面（RESET）時清掉篩選條件
  if (state.phase === 'setup' && filters !== defaultFilters) setFilters(defaultFilters)
  return <UiContext.Provider value={{ filters, setFilters }}>{children}</UiContext.Provider>
}

export function useUi(): UiContextValue {
  const value = useContext(UiContext)
  if (!value) throw new Error('useUi 必須在 UiProvider 內使用')
  return value
}
