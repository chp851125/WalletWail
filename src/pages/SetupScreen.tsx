import { useState, type FormEvent } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { navigate } from '../app/router.ts'
import { AdultToggle } from '../components/AdultToggle.tsx'
import { makeSeedCode, parseSeedCode } from '../engine/rng.ts'
import type { Mode } from '../game/index.ts'
import { formatMoney } from '../lib/format.ts'
import { LengthPicker, type Length } from './LengthPicker.tsx'
import { ModePicker } from './ModePicker.tsx'

export function SetupScreen() {
  const { state, dispatch, meta } = useGame()
  const { runLength, modes } = meta
  const [mode, setMode] = useState<Mode>('default')
  const [money, setMoney] = useState(String(modes.default.startMoney))
  const [limit, setLimit] = useState(String(modes.limited.defaultCount))
  const [length, setLength] = useState<Length>(runLength.defaultDays)
  const [customDays, setCustomDays] = useState(String(runLength.defaultDays))
  const [seed, setSeed] = useState('')
  const [seedError, setSeedError] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const code = seed.trim() ? parseSeedCode(seed) : makeSeedCode()
    setSeedError(!code)
    if (!code) {
      dispatch({ type: 'CLEAR_ERROR' })
      return
    }
    const days =
      length === 'unlimited' ? null : length === 'custom' ? Number(customDays) : length
    dispatch({
      type: 'START_RUN',
      seed: code,
      days,
      mode,
      ...(mode === 'custom' && { money: Number(money) }),
      ...(mode === 'limited' && { limitCount: Number(limit) }),
    })
    navigate('/store')
  }

  return (
    <main className="page">
      <h1>WalletWail 錢包哭哭庫</h1>
      <p className="muted">逛商城、等特賣、看史低，看看你的錢包能撐多久。</p>
      <form noValidate onSubmit={submit}>
        <ModePicker
          mode={mode}
          onMode={setMode}
          money={money}
          onMoney={setMoney}
          limit={limit}
          onLimit={setLimit}
          modes={modes}
          defaultMoneyLabel={formatMoney(modes.default.startMoney)}
        />
        <LengthPicker
          length={length}
          onLength={setLength}
          customDays={customDays}
          onCustomDays={setCustomDays}
          runLength={runLength}
        />
        <fieldset className="panel">
          <legend>局種子</legend>
          <div className="row">
            <input
              type="text"
              aria-label="局種子"
              placeholder="留空則隨機，例如 WAIL-7F3K"
              size={30}
              value={seed}
              onChange={(e) => {
                setSeed(e.target.value)
                setSeedError(false)
              }}
            />
            <button
              type="button"
              onClick={() => {
                setSeed(makeSeedCode())
                setSeedError(false)
              }}
            >
              隨機
            </button>
          </div>
          {seedError && (
            <p className="error-text" role="alert">局種子格式錯誤（應為 WAIL-XXXX）</p>
          )}
        </fieldset>
        <div className="panel">
          <AdultToggle />
        </div>
        {state.lastError && (
          <p className="error-text" role="alert">{state.lastError.message}</p>
        )}
        <div className="row">
          <button type="submit" className="primary">開始</button>
          <a href="#/rules">遊戲規則</a>
        </div>
      </form>
    </main>
  )
}
