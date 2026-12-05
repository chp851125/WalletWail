import { lazy, type ComponentType } from 'react'

function page<K extends string, P>(
  load: () => Promise<Record<K, ComponentType<P>>>,
  name: K,
) {
  return lazy(async () => ({ default: (await load())[name] }))
}

export const BrowsePage = page(() => import('../pages/BrowsePage.tsx'), 'BrowsePage')
export const GameDetailPage = page(() => import('../pages/GameDetailPage.tsx'), 'GameDetailPage')
export const BonePage = page(() => import('../pages/BonePage.tsx'), 'BonePage')
export const LibraryPage = page(() => import('../pages/LibraryPage.tsx'), 'LibraryPage')
export const WishlistPage = page(() => import('../pages/WishlistPage.tsx'), 'WishlistPage')
export const CartPage = page(() => import('../pages/CartPage.tsx'), 'CartPage')
export const StatsPage = page(() => import('../pages/StatsPage.tsx'), 'StatsPage')
export const SettlePage = page(() => import('../pages/SettlePage.tsx'), 'SettlePage')
export const RulesPage = page(() => import('../pages/RulesPage.tsx'), 'RulesPage')
export const SettingsPage = page(() => import('../pages/SettingsPage.tsx'), 'SettingsPage')
export const CoversPage = page(() => import('../pages/CoversPage.tsx'), 'CoversPage')
export const NotFoundPage = page(() => import('../pages/NotFoundPage.tsx'), 'NotFoundPage')
