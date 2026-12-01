import { useState } from 'react'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import { GameCell } from '../components/GameCell.tsx'
import { formatMoney } from '../lib/format.ts'
import {
  defaultLibraryOptions, libraryRows, refundedRows, type LibraryOptions,
} from '../store/lists.ts'
import { LibraryFilters } from './LibraryFilters.tsx'
import { LibraryTable } from './LibraryTable.tsx'

function RefundLog() {
  const ctx = useStoreCtx()
  const rows = refundedRows(ctx)
  const dayNo = (day: number) => day - ctx.state.run!.startDay + 1
  return (
    <details className="panel refund-log">
      <summary>退款紀錄（{rows.length}）</summary>
      {rows.length === 0 && <p className="muted">沒有退款紀錄</p>}
      <ul className="item-list">
        {rows.map((r) => (
          <li key={r.game.id} className="item-row">
            <GameCell game={r.game} />
            <div className="item-info">
              <span>購買價 {formatMoney(r.price)}</span>
              <span className="muted">
                第 {dayNo(r.purchaseDay)} 天購買 · 第 {dayNo(r.refundedDay)} 天退款
              </span>
            </div>
          </li>
        ))}
      </ul>
    </details>
  )
}

export function LibraryPage() {
  const ctx = useStoreCtx()
  const [options, setOptions] = useState(defaultLibraryOptions)
  const { showAdult } = ctx.state.settings
  const { limitCount } = ctx.state.run!
  const visibleTag = (t: string) => showAdult || t !== 'adult'
  // 成人向關閉時，先前選的成人向標籤不生效
  const applied = { ...options, tags: options.tags.filter(visibleTag) }
  const { rows, hiddenAdultCount, ownedCount, unplayedCount, spent } = libraryRows(ctx, applied)
  // 標籤選項來自庫內遊戲；已選的保留，才能取消
  const inLibrary = new Set([
    ...libraryRows(ctx).rows.flatMap((r) => r.game.tags),
    ...applied.tags,
  ])
  const tags = Object.keys(ctx.env.meta.tags).filter((t) => inLibrary.has(t) && visibleTag(t))
  const update = (patch: Partial<LibraryOptions>) => setOptions((o) => ({ ...o, ...patch }))

  return (
    <main className="page page-wide">
      <h1>遊戲庫</h1>
      <div className="panel row library-summary">
        <span>擁有 {ownedCount} 款</span>
        <span>總花費 {formatMoney(spent)}</span>
        <span>未玩 {unplayedCount} 款</span>
        {limitCount !== undefined && <span>名額 {ownedCount} / {limitCount}</span>}
        {hiddenAdultCount > 0 && (
          <span className="muted">
            有 {hiddenAdultCount} 款成人向遊戲被隱藏（可在<a href="#/settings">設定</a>開啟）
          </span>
        )}
      </div>
      {ownedCount === 0 ? (
        <p>
          遊戲庫還是空的。<a href="#/browse">前往瀏覽遊戲</a>
        </p>
      ) : (
        <>
          <LibraryFilters options={applied} tags={tags} onChange={update} />
          <p>顯示 {rows.length} 款</p>
          {rows.length > 0 ? (
            <LibraryTable rows={rows} />
          ) : (
            <p className="muted">沒有符合條件的遊戲</p>
          )}
        </>
      )}
      <RefundLog />
    </main>
  )
}
