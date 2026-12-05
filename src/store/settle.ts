import { settlement, type Action, type Mode, type State } from '../game/index.ts'
import { evaluateAchievements } from './achievements.ts'
import { accountValueBar, overview } from './statsPage.ts'
import type { StoreCtx } from './visibility.ts'

// 本檔一律計入全部購買，不套用成人向過濾
export function modeLabel(mode: Mode, limitCount?: number): string {
  if (mode === 'unlimited') return '無限金錢'
  if (mode === 'custom') return '自訂金額'
  if (mode === 'default') return '系統預設'
  return `限購 ${limitCount} 款`
}

const settledDayIndex = (state: State) => state.settledDay! - state.run!.startDay + 1

export function settleView(ctx: StoreCtx) {
  const { env, state } = ctx
  const run = state.run!
  const report = settlement(state, env)
  const { routes, tierLabels } = env.meta.achievements
  const achievements = evaluateAchievements(ctx)
  return {
    dayIndex: settledDayIndex(state),
    days: run.days,
    modeLabel: modeLabel(run.mode, run.limitCount),
    startMoney: run.startMoney,
    limitCount: run.limitCount,
    seed: run.seed,
    overview: overview(ctx),
    accountValue: accountValueBar(ctx),
    owned: [...report.owned].sort((a, b) => a.day - b.day),
    refunded: report.refunded,
    // 穩定排序：同階維持 meta 順序
    unlocked: achievements.filter((a) => a.tier > 0).sort((a, b) => b.tier - a.tier),
    unlockedCount: achievements.reduce((total, a) => total + a.tier, 0),
    totalTiers: routes.length * tierLabels.length,
  }
}

export function replayConfig(state: State): Extract<Action, { type: 'START_RUN' }> {
  const { seed, initialDays, mode, startMoney, limitCount } = state.run!
  return {
    type: 'START_RUN',
    seed,
    days: initialDays,
    mode,
    ...((mode === 'custom' || mode === 'default') && { money: startMoney! }),
    ...(limitCount !== undefined && { limitCount }),
  }
}

export function shareText(state: State, info: ReturnType<typeof overview>): string {
  const { seed, mode, limitCount } = state.run!
  const money = (n: number) => `NT$${n.toLocaleString('zh-TW')}`
  return [
    `WalletWail ${seed}`,
    `${settledDayIndex(state)} 天`,
    modeLabel(mode, limitCount),
    `擁有 ${info.ownedCount} 款`,
    `實付 ${money(info.spent)}`,
    `省下 ${money(info.savedAmount)}（${Math.round(info.savedPct)}%）`,
  ].join(' · ')
}
