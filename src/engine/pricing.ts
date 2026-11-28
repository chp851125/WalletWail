import type { Game, Meta, Range } from '../data/types.ts'
import { eventsOnDay, toDay, weekIndex, type EventInstance } from './calendar.ts'
import { rand } from './rng.ts'

const STEP = 5
const WEEKLY_DURATION: Range = [3, 7]
const GUARANTEE_DURATION = 7
const BONE_DISCOUNT = 50
const MEGA_DISCOUNT = 80
// [折扣上限門檻, 閃購抽樣權重]，由高到低
const FLASH_WEIGHTS: [number, number][] = [
  [80, 4],
  [70, 2],
  [0, 1],
]

export type DiscountSource = 'none' | 'weekly' | 'event' | 'flash' | 'guarantee'
export type DiscountLevel = 'none' | 'sale' | 'bone' | 'mega'

export interface Discount {
  discount: number
  source: DiscountSource
  eventId?: string
}

export interface PriceInfo extends Discount {
  price: number
}

export interface LowestPrice {
  price: number
  day: number
  discount: number
}

const NO_DISCOUNT: Discount = { discount: 0, source: 'none' }

const lerp = ([min, max]: Range, t: number) => min + (max - min) * t
const roundStep = (value: number) => Math.round(value / STEP) * STEP
const randInt = ([min, max]: Range, r: number) => min + Math.floor(r * (max - min + 1))

// 在 [min, max] 內取 5 的倍數
function pickStep([min, max]: Range, r: number): number {
  return randInt([Math.ceil(min / STEP), Math.floor(max / STEP)], r) * STEP
}

export function discountLevel(discount: number): DiscountLevel {
  if (discount >= MEGA_DISCOUNT) return 'mega'
  if (discount >= BONE_DISCOUNT) return 'bone'
  return discount > 0 ? 'sale' : 'none'
}

export function createPricer(games: Game[], meta: Meta, seed: string, startDay: number) {
  const { saleDepth, flashDeal, sequelBoost, newRelease, prehistoryGuarantee } = meta
  const historyStart = startDay - meta.preHistoryDays

  const entries = new Map(
    games.map((game) => [
      game.id,
      { game, release: toDay(game.releaseDate), cache: new Map<number, Discount>() },
    ]),
  )
  // 前作 id → 各續作發售日
  const sequelReleases = new Map<string, number[]>()
  for (const game of games) {
    if (game.entryType !== 'sequel') continue
    const list = sequelReleases.get(game.prevId) ?? []
    list.push(toDay(game.releaseDate))
    sequelReleases.set(game.prevId, list)
  }

  const capCache = new Map<string, number>()
  const flashCache = new Map<number, string[]>()
  const eventCache = new Map<number, EventInstance[]>()

  function entryOf(id: string) {
    const entry = entries.get(id)
    if (!entry) throw new Error(`找不到遊戲：${id}`)
    return entry
  }

  function capOf(id: string): number {
    let cap = capCache.get(id)
    if (cap !== undefined) return cap
    const { tier } = entryOf(id).game
    const weights = meta.discountCap.weightsByTier[tier]
    let roll = rand(seed, id, 'cap') * weights.reduce((sum, w) => sum + w, 0)
    let bucket = 0
    while (bucket < weights.length - 1 && roll >= weights[bucket]) roll -= weights[bucket++]
    cap = pickStep(meta.discountCap.buckets[bucket], rand(seed, id, 'capv'))
    if (prehistoryGuarantee.tiers.includes(tier)) {
      cap = Math.max(cap, prehistoryGuarantee.minDiscount)
    }
    capCache.set(id, cap)
    return cap
  }

  function drawDiscount(cap: number, nearCapChance: number, ...keys: (string | number)[]): number {
    const { minDiscount, skewExponent, nearCapRange } = saleDepth
    const raw =
      rand(...keys, 'near') < nearCapChance
        ? cap * lerp(nearCapRange, rand(...keys, 'nearv'))
        : minDiscount + (cap - minDiscount) * rand(...keys, 'u') ** skewExponent
    return Math.min(cap, Math.max(minDiscount, roundStep(raw)))
  }

  function flashDealsOn(day: number): string[] {
    let deals = flashCache.get(day)
    if (deals) return deals
    const pool: { id: string; weight: number }[] = []
    for (const { game, release } of entries.values()) {
      if (day < release + newRelease.noDiscountDays) continue
      if (flashDeal.excludeBehaviors.includes(game.saleBehavior)) continue
      const cap = capOf(game.id)
      const weight = flashDeal.preferHighCap
        ? FLASH_WEIGHTS.find(([min]) => cap >= min)![1]
        : 1
      pool.push({ id: game.id, weight })
    }
    const count = randInt(flashDeal.perDay, rand(seed, 'flashN', day))
    deals = []
    for (let i = 0; i < count && pool.length > 0; i++) {
      let roll = rand(seed, 'flash', day, i) * pool.reduce((sum, c) => sum + c.weight, 0)
      let index = 0
      while (index < pool.length - 1 && roll >= pool[index].weight) roll -= pool[index++].weight
      deals.push(pool.splice(index, 1)[0].id)
    }
    flashCache.set(day, deals)
    return deals
  }

  function weeklySale(game: Game, day: number): Discount | null {
    const week = weekIndex(day)
    let chance = meta.saleBehaviors[game.saleBehavior].weeklySaleChance
    const boosted = sequelReleases
      .get(game.id)
      ?.some((release) => day >= release && day < release + sequelBoost.days)
    if (boosted) chance = Math.min(1, chance * sequelBoost.prevGameWeeklySaleChanceMultiplier)
    if (rand(seed, game.id, 'wk', week) >= chance) return null
    const duration = randInt(WEEKLY_DURATION, rand(seed, game.id, 'wk', week, 'dur'))
    const offset = randInt([0, 7 - duration], rand(seed, game.id, 'wk', week, 'off'))
    const from = week * 7 + offset
    if (day < from || day >= from + duration) return null
    const discount = drawDiscount(
      capOf(game.id), saleDepth.weekdayNearCapChance, seed, game.id, 'wk', week,
    )
    return { discount, source: 'weekly' }
  }

  function eventSales(game: Game, day: number): Discount[] {
    let instances = eventCache.get(day)
    if (!instances) eventCache.set(day, (instances = eventsOnDay(day, meta)))
    const { eventParticipation } = meta.saleBehaviors[game.saleBehavior]
    return instances.flatMap(({ event, year }): Discount[] => {
      const { id: eventId, themeTags } = event
      if (themeTags.length > 0 && !themeTags.some((t) => game.tags.includes(t))) return []
      const keys = [seed, game.id, 'ev', eventId, year]
      if (rand(...keys) >= eventParticipation * event.participation) return []
      const discount = drawDiscount(capOf(game.id), event.nearCapChance, ...keys)
      return [{ discount, source: 'event', eventId }]
    })
  }

  function flashSale(id: string, day: number): Discount | null {
    if (!flashDealsOn(day).includes(id)) return null
    const cap = capOf(id)
    const raw = cap * lerp(flashDeal.nearCapRange, rand(seed, id, 'flashd', day))
    return { discount: Math.min(cap, roundStep(raw)), source: 'flash' }
  }

  function guaranteeSale(game: Game, release: number, day: number): Discount | null {
    if (!prehistoryGuarantee.tiers.includes(game.tier)) return null
    const first = Math.max(historyStart, release + newRelease.noDiscountDays)
    const last = startDay - GUARANTEE_DURATION
    if (first > last) return null
    const from = randInt([first, last], rand(seed, game.id, 'gua'))
    if (day < from || day >= from + GUARANTEE_DURATION) return null
    const range: Range = [prehistoryGuarantee.minDiscount, capOf(game.id)]
    return { discount: pickStep(range, rand(seed, game.id, 'guav')), source: 'guarantee' }
  }

  function discountOn(id: string, day: number): Discount {
    const { game, release, cache } = entryOf(id)
    let result = cache.get(day)
    if (result) return result
    result = NO_DISCOUNT
    if (day >= release + newRelease.noDiscountDays) {
      // 折扣相同時，排前面的來源優先
      const candidates = [
        ...eventSales(game, day),
        flashSale(id, day),
        weeklySale(game, day),
        guaranteeSale(game, release, day),
      ]
      for (const c of candidates) if (c && c.discount > result.discount) result = c
    }
    cache.set(day, result)
    return result
  }

  function priceOn(id: string, day: number): PriceInfo | null {
    const { game, release } = entryOf(id)
    if (day < release) return null
    const info = discountOn(id, day)
    const price = Math.max(1, Math.round((game.basePrice * (100 - info.discount)) / 100))
    return { price, ...info }
  }

  function series(id: string, from: number, to: number): { startDay: number; prices: number[] } {
    const first = Math.max(from, entryOf(id).release)
    const prices: number[] = []
    for (let day = first; day <= to; day++) prices.push(priceOn(id, day)!.price)
    return { startDay: first, prices }
  }

  function lowestUntil(id: string, day: number): LowestPrice | null {
    let lowest: LowestPrice | null = null
    for (let d = Math.max(entryOf(id).release, historyStart); d <= day; d++) {
      const { price, discount } = priceOn(id, d)!
      if (!lowest || price < lowest.price) lowest = { price, day: d, discount }
    }
    return lowest
  }

  function isHistoricalLow(id: string, day: number): boolean {
    const today = priceOn(id, day)
    return !!today && today.discount > 0 && today.price === lowestUntil(id, day)?.price
  }

  function onSale(day: number): string[] {
    return games
      .map(({ id }) => ({ id, discount: discountOn(id, day).discount }))
      .filter((g) => g.discount > 0)
      .sort((a, b) => b.discount - a.discount)
      .map((g) => g.id)
  }

  return {
    capOf, discountOn, drawDiscount, flashDealsOn, priceOn, series, lowestUntil,
    isHistoricalLow, discountLevel, onSale,
  }
}

export type Pricer = ReturnType<typeof createPricer>
