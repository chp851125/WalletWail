import { useEffect, useRef } from 'react'
import { focusMain } from './mainFocus.ts'

const SITE = 'WalletWail 錢包哭哭庫'

// 必須放在 Suspense 內、頁面之後：lazy 頁面載入完成後才會執行
export function RouteEffects({ viewKey, title }: { viewKey: string; title: string }) {
  const previous = useRef<string | null>(null)

  useEffect(() => {
    document.title = `${title} · ${SITE}`
  }, [title])

  useEffect(() => {
    const changed = previous.current !== null && previous.current !== viewKey
    previous.current = viewKey
    if (!changed) return
    window.scrollTo(0, 0)
    if (!document.querySelector('[role="dialog"]')) focusMain()
  }, [viewKey])

  return null
}
