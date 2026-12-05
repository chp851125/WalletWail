import {
  createContext, useCallback, useContext, useEffect, useState,
  type Dispatch, type ReactNode, type SetStateAction,
} from 'react'
import { defaultBoneOptions, type BoneOptions } from '../store/bone.ts'
import { defaultFilters, type BrowseFilters } from '../store/filters.ts'
import { useGame } from './GameContext.tsx'

export type NoticeKind = 'info' | 'success' | 'warn'

export interface Notice {
  text: string
  kind: NoticeKind
}

const NOTICE_MS = 4000

interface UiContextValue {
  filters: BrowseFilters
  setFilters: Dispatch<SetStateAction<BrowseFilters>>
  boneOptions: BoneOptions
  setBoneOptions: Dispatch<SetStateAction<BoneOptions>>
  notice: Notice | null
  showNotice: (text: string, kind: NoticeKind) => void
  resetUi: () => void
}

const UiContext = createContext<UiContextValue | null>(null)

export function UiProvider({ children }: { children: ReactNode }) {
  const { state } = useGame()
  const [filters, setFilters] = useState(defaultFilters)
  const [boneOptions, setBoneOptions] = useState(defaultBoneOptions)
  const [notice, setNotice] = useState<Notice | null>(null)
  const showNotice = useCallback(
    (text: string, kind: NoticeKind) => setNotice({ text, kind }),
    [],
  )
  // 同種子重玩不會經過開局畫面的 render，需主動清除
  const resetUi = useCallback(() => {
    setFilters(defaultFilters)
    setBoneOptions(defaultBoneOptions)
    setNotice(null)
  }, [])
  // 回到開局畫面（RESET）時清掉篩選條件與提示
  if (state.phase === 'setup' && filters !== defaultFilters) setFilters(defaultFilters)
  if (state.phase === 'setup' && boneOptions !== defaultBoneOptions) {
    setBoneOptions(defaultBoneOptions)
  }
  if (state.phase === 'setup' && notice) setNotice(null)

  // 每次都是新物件，連續提示會重新計時
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), NOTICE_MS)
    return () => window.clearTimeout(timer)
  }, [notice])

  const value = { filters, setFilters, boneOptions, setBoneOptions, notice, showNotice, resetUi }
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>
}

export function useUi(): UiContextValue {
  const value = useContext(UiContext)
  if (!value) throw new Error('useUi 必須在 UiProvider 內使用')
  return value
}
