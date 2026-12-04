import { useEffect, useRef, useState } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { ExpiredDialog } from './ExpiredDialog.tsx'

export function ExpiredBanner() {
  const { state, dispatch, meta } = useGame()
  const [open, setOpen] = useState(false)
  const wasExpired = useRef(state.expired)

  // 只在 false → true 的當下自動開啟
  useEffect(() => {
    if (state.expired && !wasExpired.current) setOpen(true)
    if (!state.expired) setOpen(false)
    wasExpired.current = state.expired
  }, [state.expired])

  if (!state.expired) return null
  return (
    <>
      <div className="expired-banner" role="status">
        <strong>已到設定天數</strong>
        <div className="row">
          <button type="button" className="primary" onClick={() => dispatch({ type: 'SETTLE' })}>
            結算
          </button>
          {meta.runLength.extendOptions.map((days) => (
            <button key={days} type="button" onClick={() => dispatch({ type: 'EXTEND_RUN', days })}>
              再玩 +{days} 天
            </button>
          ))}
          <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>選擇</button>
        </div>
      </div>
      {open && <ExpiredDialog onClose={() => setOpen(false)} />}
    </>
  )
}
