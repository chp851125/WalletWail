import { useRef } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import { formatMoney } from '../lib/format.ts'
import { expirySummary } from '../store/bone.ts'
import { ModalShell } from './ModalShell.tsx'

export function ExpiredDialog({ onClose }: { onClose: () => void }) {
  const { dispatch, meta } = useGame()
  const summary = expirySummary(useStoreCtx())
  const settleBtn = useRef<HTMLButtonElement>(null)
  const { min, paid, max } = summary.accountValue

  return (
    <ModalShell
      title="已到設定天數"
      initialFocus={settleBtn}
      onEscape={onClose}
      actions={
        <>
          <button type="button" className="text-button" onClick={onClose}>先逛逛</button>
          {meta.runLength.extendOptions.map((days) => (
            <button key={days} type="button" onClick={() => dispatch({ type: 'EXTEND_RUN', days })}>
              再玩 +{days} 天
            </button>
          ))}
          <button
            ref={settleBtn}
            type="button"
            className="primary"
            onClick={() => dispatch({ type: 'SETTLE' })}
          >
            結算
          </button>
        </>
      }
    >
      <p>第 {summary.dayIndex} / {summary.days} 天</p>
      <p>擁有 {summary.ownedCount} 款</p>
      <p>總花費 {formatMoney(summary.spent)}</p>
      <p>
        帳號價值：最低 {formatMoney(min)} / 實付 {formatMoney(paid)} / 最高 {formatMoney(max)}
      </p>
      <p>已解鎖成就 {summary.unlockedCount} 項</p>
    </ModalShell>
  )
}
