import { useStoreCtx } from '../app/useStoreCtx.ts'
import { AchievementsPanel } from '../components/achievements/AchievementsPanel.tsx'
import { AccountValueCard } from '../components/stats/AccountValueCard.tsx'
import { BarList, type BarItem } from '../components/stats/BarList.tsx'
import { OverviewCards } from '../components/stats/OverviewCards.tsx'
import { SpendingChart } from '../components/stats/SpendingChart.tsx'
import { formatMoney } from '../lib/format.ts'
import { accountValueBar, distributions, overview, spendingSeries } from '../store/statsPage.ts'

function Group({ title, items }: { title: string; items: BarItem[] }) {
  return (
    <div>
      <h3>{title}</h3>
      <BarList items={items} />
    </div>
  )
}

export function StatsPage() {
  const ctx = useStoreCtx()
  const info = overview(ctx)

  if (info.ownedCount === 0) {
    return (
      <main className="page">
        <h1>統計</h1>
        <p>
          目前沒有擁有任何遊戲，買了之後這裡才有數字可看。<a href="#/store">前往商城</a>
        </p>
        <AchievementsPanel />
      </main>
    )
  }

  const { byTier, byRating, byDiscount, byTag } = distributions(ctx)
  return (
    <main className="page">
      <h1>統計</h1>
      <AccountValueCard bar={accountValueBar(ctx)} info={info} />
      <OverviewCards info={info} />
      <section className="panel">
        <h2>花費走勢</h2>
        <SpendingChart series={spendingSeries(ctx)} />
      </section>
      <section className="panel">
        <h2>分佈</h2>
        <div className="dist-grid">
          <Group
            title="遊戲分級"
            items={byTier.map((t) => ({
              label: `${t.tier} ${t.label}`, value: t.count, secondary: formatMoney(t.spent),
            }))}
          />
          <Group title="評價等級" items={byRating.map((r) => ({ label: r.zh, value: r.count }))} />
          <Group title="購買折扣" items={byDiscount.map((d) => ({ label: d.label, value: d.count }))} />
          <Group title="標籤前 6 名" items={byTag.map((t) => ({ label: t.zh, value: t.count }))} />
        </div>
      </section>
      <AchievementsPanel />
    </main>
  )
}
