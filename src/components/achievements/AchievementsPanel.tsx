import { useState } from 'react'
import { useAchievements } from '../../app/useAchievements.ts'
import { useGame } from '../../app/GameContext.tsx'
import type { Achievement } from '../../store/achievements.ts'
import { AchievementCard } from './AchievementCard.tsx'

const FILTERS = [
  { id: 'all', label: '全部', test: () => true },
  { id: 'unlocked', label: '已解鎖', test: (a: Achievement) => a.tier > 0 },
  { id: 'progress', label: '進行中', test: (a: Achievement) => a.evaluable && a.tier < 3 },
] as const

type FilterId = (typeof FILTERS)[number]['id']

export function AchievementsPanel() {
  const { meta, state } = useGame()
  const list = useAchievements()
  const [filter, setFilter] = useState<FilterId>('all')
  if (!list) return null

  const { routes, tierLabels } = meta.achievements
  const unlocked = list.reduce((total, a) => total + a.tier, 0)
  // 穩定排序：金、銀、銅，其餘維持 meta 順序
  const shown = list
    .filter(FILTERS.find((f) => f.id === filter)!.test)
    .sort((a, b) => b.tier - a.tier)

  return (
    <section className="panel">
      <h2>成就</h2>
      <p>已解鎖 {unlocked} / {routes.length * tierLabels.length}</p>
      <div className="ach-filters" role="group" aria-label="成就篩選">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p>目前沒有符合的成就。</p>
      ) : (
        <ul className="ach-grid">
          {shown.map((item) => (
            <AchievementCard
              key={item.id}
              item={item}
              route={routes.find((r) => r.id === item.id)!}
              tierLabels={tierLabels}
              unlimited={state.run?.mode === 'unlimited'}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
