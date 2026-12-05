import { useEffect } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { navigate } from '../app/router.ts'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import { useUi } from '../app/UiContext.tsx'
import { AchievementCard } from '../components/achievements/AchievementCard.tsx'
import { OwnedTable } from '../components/settle/OwnedTable.tsx'
import { RefundList } from '../components/settle/RefundList.tsx'
import { AccountValueCard } from '../components/stats/AccountValueCard.tsx'
import { OverviewCards } from '../components/stats/OverviewCards.tsx'
import { copyText } from '../lib/clipboard.ts'
import { formatMoney } from '../lib/format.ts'
import { replayConfig, settleView, shareText } from '../store/settle.ts'

export function SettlePage() {
  const ctx = useStoreCtx()
  const { dispatch } = useGame()
  const { showNotice, resetUi } = useUi()
  const view = settleView(ctx)
  const { routes, tierLabels } = ctx.env.meta.achievements

  // 要用大括號：新版瀏覽器的 scrollTo 會回傳 Promise
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const copy = async (text: string, label: string) => {
    if (await copyText(text)) showNotice(`已複製${label}`, 'success')
    else showNotice(`複製失敗，請手動複製：${text}`, 'warn')
  }
  const leave = (replay: boolean) => {
    const config = replay ? replayConfig(ctx.state) : null
    resetUi()
    dispatch({ type: 'RESET' })
    if (config) dispatch(config)
    navigate('/store')
    window.scrollTo(0, 0)
  }

  return (
    <main className="page page-wide">
      <h1>結算 · 第 {view.dayIndex} 天</h1>
      <div className="row settle-meta">
        <span>模式：{view.modeLabel}</span>
        <span>起始金額：{view.startMoney === null ? '∞' : formatMoney(view.startMoney)}</span>
        <span>局種子：{view.seed}</span>
        <button type="button" onClick={() => copy(view.seed, '種子')}>複製種子</button>
        <button type="button" onClick={() => copy(shareText(ctx.state, view.overview), '戰績')}>
          複製戰績
        </button>
      </div>

      <AccountValueCard bar={view.accountValue} info={view.overview} />
      <OverviewCards info={view.overview} linkGames={false} />

      <h2>買過的遊戲</h2>
      {view.owned.length === 0 ? (
        <p className="muted">這一局沒有留下任何遊戲。</p>
      ) : (
        <OwnedTable owned={view.owned} />
      )}
      <RefundList refunded={view.refunded} />

      <section className="panel">
        <h2>成就</h2>
        <p>已解鎖 {view.unlockedCount} / {view.totalTiers}</p>
        {view.unlocked.length === 0 ? (
          <p className="muted">這一局沒有解鎖成就。</p>
        ) : (
          <ul className="ach-grid">
            {view.unlocked.map((item) => (
              <AchievementCard
                key={item.id}
                item={item}
                route={routes.find((r) => r.id === item.id)!}
                tierLabels={tierLabels}
                unlimited={ctx.state.run!.mode === 'unlimited'}
              />
            ))}
          </ul>
        )}
      </section>

      <div className="row">
        <button type="button" className="primary" onClick={() => leave(false)}>再玩一局</button>
        <button type="button" onClick={() => leave(true)}>同種子重玩</button>
      </div>
    </main>
  )
}
