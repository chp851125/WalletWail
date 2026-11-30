import { ratingRank } from '../data/rating.ts'
import type { Game } from '../data/types.ts'
import { toDay } from '../engine/calendar.ts'
import type { DiscountLevel } from '../engine/pricing.ts'
import { ownedIds } from '../game/index.ts'
import { compareId, visibleGames, type StoreCtx } from './visibility.ts'

export type SortKey = 'popular' | 'discount' | 'priceAsc' | 'priceDesc' | 'rating' | 'newest'

export interface BrowseFilters {
  query: string
  tags: string[]
  tagMode: 'all' | 'any'
  minPrice: number | null
  maxPrice: number | null
  minRating: string | null
  onSaleOnly: boolean
  lowOnly: boolean
  hideOwned: boolean
  sort: SortKey
}

export const defaultFilters: BrowseFilters = {
  query: '',
  tags: [],
  tagMode: 'all',
  minPrice: null,
  maxPrice: null,
  minRating: null,
  onSaleOnly: false,
  lowOnly: false,
  hideOwned: false,
  sort: 'popular',
}

export interface StoreItem {
  game: Game
  price: number
  discount: number
  level: DiscountLevel
  owned: boolean
}

export function queryGames(ctx: StoreCtx, filters: BrowseFilters): StoreItem[] {
  const { env, state } = ctx
  const { meta, pricer } = env
  const owned = new Set(ownedIds(state))
  const query = filters.query.trim().toLowerCase()
  // 評價不足的 rank 排在所有等級之後
  const unrated = meta.ratingLevels.length
  const rankOf = (g: Game) => ratingRank(g.ratingPercent, g.reviewCount, meta) ?? unrated
  const minRank =
    filters.minRating === null
      ? null
      : meta.ratingLevels.findIndex((l) => l.id === filters.minRating)

  const matchesQuery = (g: Game) =>
    query === '' ||
    [g.name, g.tagline, g.developer, ...g.tags.map((t) => meta.tags[t])].some((text) =>
      text.toLowerCase().includes(query),
    )
  const matchesTags = (g: Game) => {
    if (filters.tags.length === 0) return true
    const has = (t: string) => g.tags.includes(t)
    return filters.tagMode === 'all' ? filters.tags.every(has) : filters.tags.some(has)
  }

  const items = visibleGames(ctx)
    .filter(
      (g) =>
        matchesQuery(g) &&
        matchesTags(g) &&
        (minRank === null || rankOf(g) <= minRank) &&
        !(filters.hideOwned && owned.has(g.id)),
    )
    .map((game): StoreItem => {
      const { price, discount } = pricer.priceOn(game.id, state.today)!
      const level = pricer.discountLevel(discount)
      return { game, price, discount, level, owned: owned.has(game.id) }
    })
    .filter(
      (i) =>
        (filters.minPrice === null || i.price >= filters.minPrice) &&
        (filters.maxPrice === null || i.price <= filters.maxPrice) &&
        (!filters.onSaleOnly || i.discount > 0) &&
        // 史低計算較貴，放最後
        (!filters.lowOnly || pricer.isHistoricalLow(i.game.id, state.today)),
    )

  const compare: Record<SortKey, (a: StoreItem, b: StoreItem) => number> = {
    popular: (a, b) => b.game.reviewCount - a.game.reviewCount,
    discount: (a, b) => b.discount - a.discount,
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    rating: (a, b) =>
      Number(rankOf(a.game) === unrated) - Number(rankOf(b.game) === unrated) ||
      b.game.ratingPercent - a.game.ratingPercent,
    newest: (a, b) => toDay(b.game.releaseDate) - toDay(a.game.releaseDate),
  }
  return items.sort((a, b) => compare[filters.sort](a, b) || compareId(a.game, b.game))
}
