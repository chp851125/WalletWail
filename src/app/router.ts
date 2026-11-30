import { useMemo, useSyncExternalStore } from 'react'

const PAGES = [
  'store', 'browse', 'game', 'bone', 'library', 'wishlist',
  'cart', 'stats', 'rules', 'settings', 'settle',
] as const

export type RouteName = (typeof PAGES)[number]

export interface Route {
  name: RouteName
  params: Record<string, string>
}

const FALLBACK: Route = { name: 'store', params: {} }

function decode(text: string): string {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

export function parseHash(hash: string): Route {
  const [first, ...rest] = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const name = PAGES.find((page) => page === first)
  if (!name || rest.length !== (name === 'game' ? 1 : 0)) return FALLBACK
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

// path 可寫 '/store' 或 '#/store'
export function navigate(path: string) {
  window.location.hash = path.replace(/^#/, '')
}
