import { useGame } from '../app/GameContext.tsx'
import { renderCoverSvg } from '../cover/render.ts'
import type { CoverSpec } from '../cover/types.ts'
import type { CoverStyle } from '../data/types.ts'

// 同樣四個場景套用每種畫風，方便比較
const SCENES: [string, CoverSpec['palette']][] = [
  ['city/solo/cat+lantern', { bg: '#17324d', mid: '#3f7f8c', accent: '#f2b134' }],
  ['sea/offset/ship+whale', { bg: '#f4d9c6', mid: '#5c4b8a', accent: '#e4572e' }],
  ['shelf/ring/teapot+letter+key', { bg: '#251436', mid: '#8a3a78', accent: '#ffcf5c' }],
  ['hills/crop/robot+flower', { bg: '#cfe8dc', mid: '#2f6f5e', accent: '#ef6f6c' }],
]

const EPIC_SCENES = ['whalefall', 'ascension', 'lanternnight', 'aurorarally']

const sample = (style: CoverStyle, index: number): CoverSpec => ({
  id: `demo-${style}-${index}`,
  name: `${style} ${index + 1}`,
  motif: style === 'epic' ? `scene/${EPIC_SCENES[index]}` : SCENES[index][0],
  palette: SCENES[index][1],
  style,
  tier: style === 'epic' ? 'A' : 'B',
  tags: [],
})

export function CoverSamples() {
  const { meta } = useGame()
  return (
    <>
      {(Object.keys(meta.coverStyles) as CoverStyle[]).map((style) => (
        <section key={style}>
          <h2>{meta.coverStyles[style]}（{style}）</h2>
          <div className="cover-sample-row">
            {SCENES.map(([motif], index) => (
              <figure key={motif}>
                <div
                  className="cover"
                  dangerouslySetInnerHTML={{ __html: renderCoverSvg(sample(style, index), { showTitle: false }) }}
                />
              </figure>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}
