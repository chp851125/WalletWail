import type { Game } from '../data/types.ts'
import { dayIndex, ownedIds, stats } from '../game/index.ts'
import { evaluateAchievements } from './achievements.ts'
import type { StoreItem } from './filters.ts'
import { accountValueBar } from './statsPage.ts'
import { compareId, visibleGames, type StoreCtx } from './visibility.ts'

export type BoneSort = 'discount' | 'price' | 'rating' | 'popular'

export interface BoneOptions {
  sort: BoneSort
  tag: string | null
  hideOwned: boolean
  lowOnly: boolean
}

export const defaultBoneOptions: BoneOptions = {
  sort: 'discount',
  tag: null,
  hideOwned: false,
  lowOnly: false,
}

const COMPARE: Record<BoneSort, (a: StoreItem, b: StoreItem) => number> = {
  discount: (a, b) => b.discount - a.discount || a.price - b.price,
  price: (a, b) => a.price - b.price,
  rating: (a, b) => b.game.ratingPercent - a.game.ratingPercent,
  popular: (a, b) => b.game.reviewCount - a.game.reviewCount,
}

export function boneSections(ctx: StoreCtx, opts: BoneOptions) {
  const { env, state } = ctx
  const { pricer } = env
  const { levels } = env.meta.pricing
  const owned = new Set(ownedIds(state))
  const wanted = (g: Game) =>
    (opts.tag === null || g.tags.includes(opts.tag)) && !(opts.hideOwned && owned.has(g.id))

  const items = visibleGames(ctx)
    .filter(wanted)
    .map((game): StoreItem => {
      const { price, discount } = pricer.priceOn(game.id, state.today)!
      const level = pricer.discountLevel(discount)
      return { game, price, discount, level, owned: owned.has(game.id) }
    })
    .filter(
      (i) =>
        i.discount >= levels.bone &&
        (!opts.lowOnly || pricer.isHistoricalLow(i.game.id, state.today)),
    )
    .sort((a, b) => COMPARE[opts.sort](a, b) || compareId(a.game, b.game))

  const mega = items.filter((i) => i.discount >= levels.mega)
  const bone = items.filter((i) => i.discount < levels.mega)
  return { mega, bone, total: items.length }
}

export function expirySummary(ctx: StoreCtx) {
  const { state, env } = ctx
  const { ownedCount, spent, savedAmount } = stats(state, env)
  const { min, paid, max } = accountValueBar(ctx)
  return {
    dayIndex: dayIndex(state),
    days: state.run!.days,
    ownedCount,
    spent,
    savedAmount,
    accountValue: { min, paid, max },
    unlockedCount: evaluateAchievements(ctx).reduce((total, a) => total + a.tier, 0),
  }
}
