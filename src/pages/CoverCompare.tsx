import { useState } from 'react'
import { useGame } from '../app/GameContext.tsx'
import { renderCover } from '../cover/render.ts'
import { toCoverSpec } from '../cover/spec.ts'
import { isVisible } from '../store/visibility.ts'

export function CoverCompare() {
  const { games, gamesById, meta, state } = useGame()
  const [motif, setMotif] = useState('castle')
  const list = games.filter((g) => g.motif === motif && isVisible(g, state.settings.showAdult))
  return (
    <>
      <div className="row cover-filters">
        <label>
          motif{' '}
          <select value={motif} onChange={(e) => setMotif(e.target.value)}>
            {Object.entries(meta.motifs).map(([id, zh]) => <option key={id} value={id}>{zh}（{id}）</option>)}
          </select>
        </label>
        <span>共 {list.length} 款</span>
      </div>
      <div className="cover-grid">
        {list.map((g) => {
          const { svg, variant } = renderCover(toCoverSpec(g, gamesById), { showTitle: false })
          return (
            <figure key={g.id}>
              {/* SVG 字串內的文字皆已 esc，資料只來自本地檔案 */}
              <div className="cover cover-card"><div className="cover-art" dangerouslySetInnerHTML={{ __html: svg }} /></div>
              <figcaption>{g.id} · v{variant} · {g.tier}{g.style === 'janky' ? ' · janky' : ''}</figcaption>
            </figure>
          )
        })}
      </div>
    </>
  )
}
