import type { AchievementRoute } from '../../data/types.ts'
import type { Achievement } from '../../store/achievements.ts'

const MEDALS = ['bronze', 'silver', 'gold']

interface Props {
  item: Achievement
  route: AchievementRoute
  tierLabels: string[]
  unlimited: boolean
}

function reasonOf(route: AchievementRoute, unlimited: boolean): string {
  if (route.settlementOnly) return unlimited ? '無限金錢不計' : '結算時才會計算'
  if (route.minOwned !== undefined) return `至少擁有 ${route.minOwned} 款後才會計算`
  return '目前無法計算'
}

const formatValue = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 })

export function AchievementCard({ item, route, tierLabels, unlimited }: Props) {
  const unit = route.unit ?? ''
  const sign = route.direction === 'lte' ? '≤ ' : ''
  const percent = Math.round(item.progress * 100)
  const names = route.tierNames ?? tierLabels
  return (
    <li className={item.evaluable ? 'ach-card' : 'ach-card ach-card-off'}>
      <div className="ach-head">
        <strong>{item.zh}</strong>
        <span className="ach-medals">
          {MEDALS.map((medal, i) => {
            const label = `${names[i]}${item.tier > i ? '（已達成）' : '（未達成）'}`
            return (
              <span
                key={medal}
                className={`ach-medal ach-${medal}${item.tier > i ? ' ach-earned' : ''}`}
                role="img" aria-label={label} title={label}
              />
            )
          })}
        </span>
      </div>
      <p className="ach-desc">{item.desc}</p>
      <p className="ach-status">
        {item.value === null
          ? reasonOf(route, unlimited)
          : `目前 ${formatValue(item.value)}${unit} · ${
              item.nextThreshold === null
                ? '已達最高階'
                : `下一階 ${sign}${item.nextThreshold.toLocaleString('en-US')}${unit}`
            }`}
      </p>
      <div
        className="ach-track" role="progressbar" aria-label={`${item.zh}進度`}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}
      >
        <span className="ach-fill" style={{ width: `${percent}%` }} />
      </div>
    </li>
  )
}
