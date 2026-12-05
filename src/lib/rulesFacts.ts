import type { Meta, SaleEvent } from '../data/types.ts'
import { toDay } from '../engine/calendar.ts'

const SCALE_ZH: Record<SaleEvent['scale'], string> = { large: '大型', medium: '中型', small: '小型' }
// 只用來算天數，取平年
const BASE_YEAR = 2026

const shortDate = (md: string) => md.split('-').map(Number).join('/')

function eventFact(event: SaleEvent, meta: Meta) {
  const crossYear = event.end < event.start
  const days =
    toDay(`${BASE_YEAR + Number(crossYear)}-${event.end}`) - toDay(`${BASE_YEAR}-${event.start}`) + 1
  return {
    id: event.id,
    zh: event.zh,
    dateText: `${shortDate(event.start)}–${crossYear ? '隔年 ' : ''}${shortDate(event.end)}`,
    days,
    scaleZh: SCALE_ZH[event.scale],
    themeTags: event.themeTags.map((tag) => meta.tags[tag] ?? tag),
  }
}

export function rulesFacts(meta: Meta) {
  const { modes, runLength, achievements, pricing } = meta
  const routeCount = achievements.routes.length
  return {
    refundWindowDays: meta.refund.windowDays,
    refundOncePerGame: meta.refund.oncePerGame,
    defaultMoney: modes.default.startMoney,
    customMin: modes.custom.minMoney,
    customMax: modes.custom.maxMoney,
    limitedDefault: modes.limited.defaultCount,
    limitedMin: modes.limited.minCount,
    limitedMax: modes.limited.maxCount,
    limitedMoney: modes.limited.startMoney,
    presets: runLength.presets,
    defaultDays: runLength.default,
    minDays: runLength.minDays,
    unlimitedLength: runLength.unlimited,
    extendOptions: runLength.extendOptions,
    largeEventDays: runLength.guaranteeLargeEventIfDaysAtLeast,
    events: meta.events.map((e) => eventFact(e, meta)),
    flashPerDay: meta.flashDeal.perDay,
    megaLevel: pricing.levels.mega,
    noDiscountDays: meta.newRelease.noDiscountDays,
    showcaseDays: meta.newRelease.showcaseDays,
    nearLowPercent: Math.round(pricing.nearLowRatio * 100),
    routeCount,
    tierLabels: achievements.tierLabels,
    totalTiers: routeCount * achievements.tierLabels.length,
    preHistoryDays: meta.preHistoryDays,
  }
}
