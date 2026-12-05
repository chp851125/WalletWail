import { useMemo, useSyncExternalStore } from 'react'

const PAGES = [
  'store', 'browse', 'game', 'bone', 'library', 'wishlist',
  'cart', 'stats', 'rules', 'settings', 'settle', 'covers', 'notfound',
] as const

export type RouteName = (typeof PAGES)[number]

export interface Route {
  name: RouteName
  params: Record<string, string>
}

const HOME: Route = { name: 'store', params: {} }
const NOT_FOUND: Route = { name: 'notfound', params: {} }

function decode(text: string): string {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

export function parseHash(hash: string): Route {
  const [first, ...rest] = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (!first) return HOME
  const name = PAGES.find((page) => page === first)
  if (!name || rest.length !== (name === 'game' ? 1 : 0)) return NOT_FOUND
  return { name, params: name === 'game' ? { id: decode(rest[0]) } : {} }
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return useMemo(() => parseHash(hash), [hash])
}

// 換頁一律回頂端，不讓瀏覽器還原捲動位置
window.history.scrollRestoration = 'manual'

// history.state.depth 記錄站內深度，避免「返回」離開本站
let depth: number = window.history.state?.depth ?? 0
window.history.replaceState({ depth }, '')
window.addEventListener('hashchange', () => {
  const saved: unknown = window.history.state?.depth
  if (typeof saved === 'number') depth = saved
  else window.history.replaceState({ depth: ++depth }, '')
})

export const canGoBack = () => depth > 0

// 取代目前紀錄，按上一頁不會回到被導走的網址
export function redirect(path: string) {
  window.history.replaceState(window.history.state, '', `#${path.replace(/^#/, '')}`)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

// path 可寫 '/store' 或 '#/store'
export function navigate(path: string) {
  window.location.hash = path.replace(/^#/, '')
}
