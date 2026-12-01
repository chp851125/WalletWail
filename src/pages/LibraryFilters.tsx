import { useGame } from '../app/GameContext.tsx'
import type { LibraryOptions, LibrarySort } from '../store/lists.ts'

const SORTS: [LibrarySort, string][] = [
  ['purchaseDay', '購買日（新到舊）'],
  ['paid', '購買價（高到低）'],
  ['rating', '評價最好'],
  ['name', '名稱'],
  ['vsCurrent', '對比現價（買貴最多）'],
  ['vsLowest', '對比史低（差距最大）'],
]

const TOGGLES = [
  ['onlyRefundable', '只看可退款'],
  ['onlyUnplayed', '只看未玩'],
] as const

interface Props {
  options: LibraryOptions
  tags: string[]
  onChange: (patch: Partial<LibraryOptions>) => void
}

export function LibraryFilters({ options, tags, onChange }: Props) {
  const { meta } = useGame()
  const toggleTag = (tag: string) =>
    onChange({
      tags: options.tags.includes(tag)
        ? options.tags.filter((t) => t !== tag)
        : [...options.tags, tag],
    })

  return (
    <div className="panel list-filters">
      <div className="row">
        <input
          type="text"
          aria-label="搜尋遊戲庫"
          placeholder="名稱、簡介、開發商、標籤"
          value={options.query}
          onChange={(e) => onChange({ query: e.target.value })}
        />
        <label>
          排序{' '}
          <select
            value={options.sort}
            onChange={(e) => onChange({ sort: e.target.value as LibrarySort })}
          >
            {SORTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        {TOGGLES.map(([key, label]) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={options[key]}
              onChange={(e) => onChange({ [key]: e.target.checked })}
            />{' '}
            {label}
          </label>
        ))}
      </div>
      <div className="tag-list">
        {tags.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={options.tags.includes(id)}
            onClick={() => toggleTag(id)}
          >
            {meta.tags[id]}
          </button>
        ))}
      </div>
    </div>
  )
}
