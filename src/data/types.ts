export type Tier = 'A' | 'B' | 'C' | 'D' | 'E'
export type SaleBehavior = 'rare' | 'normal' | 'frequent' | 'event_only'
export type CoverStyle =
  | 'flat' | 'ink' | 'line' | 'cut' | 'riso' | 'pixel' | 'stitch' | 'glass' | 'wood' | 'neon'
  | 'crayon' | 'noir' | 'deco' | 'gloss' | 'sticker' | 'ukiyo' | 'swiss' | 'vapor' | 'janky' | 'epic'
export type EntryType = 'original' | 'sequel' | 'spinoff'

export interface Game {
  id: string
  name: string
  tagline: string
  description: string
  tags: string[]
  tier: Tier
  basePrice: number
  playHours: number
  developer: string
  releaseDate: string
  ratingPercent: number
  reviewCount: number
  saleBehavior: SaleBehavior
  motif: string
  color1: string
  color2: string
  color3: string
  style: CoverStyle
  entryType: EntryType
  prevId: string
}

export type Range = [number, number]

export interface SaleBehaviorConfig {
  zh: string
  weeklySaleChance: number
  eventParticipation: number
}

export interface SaleEvent {
  id: string
  zh: string
  start: string
  end: string
  scale: 'small' | 'medium' | 'large'
  participation: number
  nearCapChance: number
  themeTags: string[]
}

export interface RatingLevel {
  id: string
  zh: string
  minPercent: number
  minReviews: number
}

export type AchievementMetric =
  | 'peakOwned' | 'maxIn7Days' | 'ownedOverwhelming' | 'costPerHour' | 'lowBuys' | 'deepBuys'
  | 'ownedTierA' | 'ownedIndieGems' | 'fullPriceBuys' | 'dropAfterBuy' | 'refundCount'
  | 'rebuyCheaper' | 'wishLowBuys' | 'festivalBuys' | 'ownedPartyMeme' | 'ownedFlops'
  | 'balancePct' | 'ownedAdult' | 'seriesComplete'

export interface AchievementRoute {
  id: string
  zh: string
  desc: string
  metric: AchievementMetric
  direction: 'gte' | 'lte'
  thresholds: [number, number, number]
  unit?: string
  tierNames?: [string, string, string]
  minOwned?: number
  settlementOnly?: true
}

export interface AchievementsConfig {
  tierLabels: [string, string, string]
  rules: {
    burstWindowDays: number
    deepDiscount: number
    overwhelmingLevel: string
    indieGem: { tiers: Tier[]; minPercent: number; belowReviews: number }
    partyTags: string[]
    flopBelowPercent: number
    priceDrop: { days: number; ratio: number }
  }
  routes: AchievementRoute[]
}

export interface Meta {
  version: number
  tags: Record<string, string>
  tiers: Record<Tier, string>
  coverStyles: Record<CoverStyle, string>
  saleBehaviors: Record<SaleBehavior, SaleBehaviorConfig>
  discountCap: {
    buckets: Range[]
    weightsByTier: Record<Tier, number[]>
    note: string
  }
  saleDepth: {
    minDiscount: number
    skewExponent: number
    nearCapRange: Range
    weekdayNearCapChance: number
  }
  prehistoryGuarantee: { tiers: Tier[]; minDiscount: number; note: string }
  flashDeal: {
    perDay: Range
    preferHighCap: boolean
    nearCapRange: Range
    excludeBehaviors: SaleBehavior[]
  }
  pricing: {
    nearLowRatio: number
    discountStep: number
    weeklySaleDays: Range
    guaranteeSaleDays: number
    levels: { bone: number; mega: number }
    flashWeights: { minCap: number; weight: number }[]
    startDateRange: [string, string]
  }
  sequelBoost: { days: number; prevGameWeeklySaleChanceMultiplier: number }
  newRelease: { noDiscountDays: number; showcaseDays: number }
  preHistoryDays: number
  events: SaleEvent[]
  ratingLevels: RatingLevel[]
  ratingUnratedBelowReviews: number
  refund: { windowDays: number; oncePerGame: boolean }
  modes: {
    default: { startMoney: number }
    custom: { minMoney: number; maxMoney: number }
    limited: {
      defaultCount: number
      minCount: number
      maxCount: number
      startMoney: number
    }
  }
  runLength: {
    minDays: number
    presets: number[]
    default: number
    unlimited: boolean
    extendOptions: number[]
    guaranteeEventInRun: boolean
    guaranteeLargeEventIfDaysAtLeast: number
  }
  dailyRecommendCount: number
  similarGames: { count: number; developerBonus: number; tierBonus: number; minScore: number; genreBoost: number; genreTags: string[] }
  achievements: AchievementsConfig
}
