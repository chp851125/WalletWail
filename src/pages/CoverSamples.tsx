import { useGame } from '../app/GameContext.tsx'
import { renderCoverSvg, variantCountOf } from '../cover/render.ts'
import type { CoverSpec } from '../cover/types.ts'
import type { CoverStyle, Tier } from '../data/types.ts'

const TIERS: Tier[] = ['A', 'B', 'C', 'D', 'E']

const PALETTES = [
  { bg: '#17162d', mid: '#57436f', accent: '#d8b5ed' },
  { bg: '#102b3f', mid: '#267b83', accent: '#e6b85c' },
  { bg: '#263d32', mid: '#91a66b', accent: '#e8b85e' },
  { bg: '#20242e', mid: '#7a4a63', accent: '#f0703a' },
]

function sample(motif: string, index: number, tier: Tier, style: CoverStyle): CoverSpec {
  const id = `demo-${motif}-${tier}-${style}`
  return {
    id,
    name: `${motif} ${tier}`,
    motif,
    palette: PALETTES[index % PALETTES.length],
    style,
    tier,
    tags: [],
    // 同一列共用構圖，方便比較各 tier 的差異
    seriesSeed: `demo-${motif}`,
  }
}

export function CoverSamples() {
  const { meta } = useGame()
  return (
    <>
      {Object.entries(meta.motifs).map(([motif, zh], index) => (
        <section key={motif}>
          <h2>
            {zh}（{motif}）<small className="cover-variants">{variantCountOf(motif)} 種 variant</small>
          </h2>
          {(['normal', 'janky'] as const).map((style) => (
            <div key={style} className="cover-sample-row">
              {TIERS.map((tier) => (
                <figure key={tier}>
                  <div
                    className="cover"
                    dangerouslySetInnerHTML={{
                      __html: renderCoverSvg(sample(motif, index, tier, style), { showTitle: false }),
                    }}
                  />
                  <figcaption>{tier} · {style}</figcaption>
                </figure>
              ))}
            </div>
          ))}
        </section>
      ))}
    </>
  )
}
