import type { ReactNode } from 'react'
import type { Meta } from '../data/types.ts'
import type { Mode } from '../game/index.ts'
import { formatMoney } from '../lib/format.ts'

interface Props {
  mode: Mode
  onMode: (mode: Mode) => void
  money: string
  onMoney: (value: string) => void
  limit: string
  onLimit: (value: string) => void
  modes: Meta['modes']
  defaultMoneyLabel: string
}

export function ModePicker(props: Props) {
  const { mode, onMode, modes } = props
  const { custom, limited } = modes

  const card = (value: Mode, title: string, hint: string, input?: ReactNode) => (
    <div className={`mode-card${mode === value ? ' selected' : ''}`} onClick={() => onMode(value)}>
      <label>
        <input type="radio" name="mode" checked={mode === value} onChange={() => onMode(value)} />{' '}
        <strong>{title}</strong>
      </label>
      <span className="muted">{hint}</span>
      {input}
    </div>
  )

  const numberInput = (
    value: Mode, label: string, text: string, onText: (v: string) => void,
    min: number, max: number,
  ) => (
    <input
      type="number"
      aria-label={label}
      min={min}
      max={max}
      value={text}
      // 只在點擊或輸入時切換模式，鍵盤 Tab 經過不改變選擇
      onChange={(e) => {
        onMode(value)
        onText(e.target.value)
      }}
    />
  )

  return (
    <fieldset className="panel">
      <legend>模式</legend>
      <div className="mode-grid">
        {card('unlimited', '無限金錢', '想買什麼就買什麼')}
        {card(
          'custom',
          '自訂金額',
          `${formatMoney(custom.minMoney)} – ${formatMoney(custom.maxMoney)}`,
          numberInput('custom', '自訂金額', props.money, props.onMoney,
            custom.minMoney, custom.maxMoney),
        )}
        {card('default', '系統預設', `${props.defaultMoneyLabel}，不補充`)}
        {card(
          'limited',
          '限購 N 款',
          `${limited.minCount} – ${limited.maxCount} 款，資金 ${formatMoney(limited.startMoney)}`,
          numberInput('limited', '限購款數', props.limit, props.onLimit,
            limited.minCount, limited.maxCount),
        )}
      </div>
    </fieldset>
  )
}
