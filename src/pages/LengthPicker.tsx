import type { Meta } from '../data/types.ts'

export type Length = number | 'custom' | 'unlimited'

interface Props {
  length: Length
  onLength: (length: Length) => void
  customDays: string
  onCustomDays: (value: string) => void
  runLength: Meta['runLength']
}

export function LengthPicker({ length, onLength, customDays, onCustomDays, runLength }: Props) {
  const choice = (value: Length, label: string) => (
    <button
      key={value}
      type="button"
      aria-pressed={length === value}
      onClick={() => onLength(value)}
    >
      {label}
    </button>
  )

  return (
    <fieldset className="panel">
      <legend>局長</legend>
      <div className="row">
        {runLength.presets.map((days) => choice(days, `${days} 天`))}
        {choice('custom', '自訂')}
        <input
          type="number"
          aria-label="自訂天數"
          min={runLength.minDays}
          value={customDays}
          onClick={() => onLength('custom')}
          onChange={(e) => {
            onLength('custom')
            onCustomDays(e.target.value)
          }}
        />
        <span className="muted">最少 {runLength.minDays} 天</span>
        {runLength.unlimited && choice('unlimited', '無上限')}
      </div>
    </fieldset>
  )
}
