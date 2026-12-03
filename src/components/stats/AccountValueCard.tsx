import { formatMoney } from '../../lib/format.ts'
import type { accountValueBar, overview } from '../../store/statsPage.ts'

interface Props {
  bar: ReturnType<typeof accountValueBar>
  info: ReturnType<typeof overview>
}

export function AccountValueCard({ bar, info }: Props) {
  const pos = `${bar.paidPos * 100}%`
  return (
    <section className="panel">
      <h2>帳號價值</h2>
      <div className="value-ruler">
        {/* 標籤隨位置反向平移，兩端都不會超出 */}
        <strong className="value-paid" style={{ left: pos, transform: `translateX(-${pos})` }}>
          你實付 {formatMoney(bar.paid)}
        </strong>
        <div className="value-track">
          <span className="value-marker" style={{ left: pos }} />
        </div>
        <div className="value-ends">
          <span>最低價 {formatMoney(bar.min)}（史低總和）</span>
          <span>最高價 {formatMoney(bar.max)}（原價總和）</span>
        </div>
      </div>
      <p className="value-note">
        比原價省了 {formatMoney(info.savedAmount)}（{Math.round(info.savedPct)}%）；離全部史低還差{' '}
        {formatMoney(info.accountValue.gapToMin)}
      </p>
    </section>
  )
}
