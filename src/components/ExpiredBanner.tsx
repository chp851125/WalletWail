import { useGame } from '../app/GameContext.tsx'

export function ExpiredBanner() {
  const { state, dispatch, meta } = useGame()
  if (!state.expired) return null
  return (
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
      </div>
    </div>
  )
}
