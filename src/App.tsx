import { useEffect, useState } from 'react'
import { loadGames, loadMeta } from './data/loadData.ts'
import { getRatingLevel } from './data/rating.ts'
import type { Game, Meta } from './data/types.ts'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; games: Game[]; meta: Meta }

function Summary({ games, meta }: { games: Game[]; meta: Meta }) {
  const count = (match: (g: Game) => boolean) => games.filter(match).length
  const has = (g: Game, tag: string) => g.tags.includes(tag)

  return (
    <>
      <p>遊戲總數：{games.length}</p>
      <h2>各 tier 數量</h2>
      <ul>
        {Object.entries(meta.tiers).map(([tier, zh]) => (
          <li key={tier}>
            {tier}（{zh}）：{count((g) => g.tier === tier)}
          </li>
        ))}
      </ul>
      <h2>內容類別</h2>
      <ul>
        <li>一般：{count((g) => !has(g, 'meme') && !has(g, 'adult'))}</li>
        <li>meme：{count((g) => has(g, 'meme'))}</li>
        <li>adult：{count((g) => has(g, 'adult'))}</li>
        <li>續作：{count((g) => g.entryType === 'sequel')}</li>
        <li>外傳：{count((g) => g.entryType === 'spinoff')}</li>
      </ul>
      <h2>前 5 款</h2>
      <ul>
        {games.slice(0, 5).map((g) => (
          <li key={g.id}>
            {g.name}：{getRatingLevel(g.ratingPercent, g.reviewCount, meta)}
          </li>
        ))}
      </ul>
    </>
  )
}

export default function App() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let active = true
    const load = async () => {
      const meta = await loadMeta()
      const games = await loadGames(meta)
      if (active) setState({ status: 'ready', games, meta })
    }
    load().catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error)
      if (active) setState({ status: 'error', message })
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <main>
      <h1>WalletWail（錢包哭哭庫）</h1>
      {state.status === 'loading' && <p>載入中…</p>}
      {state.status === 'error' && <p role="alert">載入失敗：{state.message}</p>}
      {state.status === 'ready' && <Summary games={state.games} meta={state.meta} />}
    </main>
  )
}
