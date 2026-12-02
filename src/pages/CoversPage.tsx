import { useState } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { CoverCompare } from './CoverCompare.tsx'
import { CoverGallery } from './CoverGallery.tsx'
import { CoverSamples } from './CoverSamples.tsx'

const MODES = [
  ['samples', '樣本模式'],
  ['all', '全部遊戲'],
  ['compare', '同構圖對照'],
] as const

export function CoversPage() {
  const { state } = useGame()
  const [mode, setMode] = useState<(typeof MODES)[number][0]>('samples')
  return (
    <main className="page page-wide">
      <a href="#/store">{state.phase === 'setup' ? '返回開局畫面' : '返回商城'}</a>
      <h1>封面圖鑑</h1>
      <div className="tabs" role="tablist">
        {MODES.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={mode === id} onClick={() => setMode(id)}>
            {label}
          </button>
        ))}
      </div>
      {mode === 'samples' && <CoverSamples />}
      {mode === 'all' && <CoverGallery />}
      {mode === 'compare' && <CoverCompare />}
    </main>
  )
}
