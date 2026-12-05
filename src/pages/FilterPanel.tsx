import { useGame } from '../app/GameContext.tsx'
import { useUi } from '../app/UiContext.tsx'
import { defaultFilters, type BrowseFilters, type SortKey } from '../store/filters.ts'

const SORTS: [SortKey, string][] = [
  ['popular', '熱門（評價數）'],
  ['discount', '折扣最多'],
  ['priceAsc', '價格低到高'],
  ['priceDesc', '價格高到低'],
  ['rating', '評價最好'],
  ['newest', '最新發售'],
]

const TOGGLES = [
  ['onSaleOnly', '只看特賣'],
  ['lowOnly', '只看史低'],
  ['hideOwned', '隱藏已擁有'],
] as const

const toPrice = (text: string) => (text === '' ? null : Math.max(0, Number(text)))

export function FilterPanel() {
  const { meta, state } = useGame()
  const { filters, setFilters } = useUi()
  const update = (patch: Partial<BrowseFilters>) => setFilters((f) => ({ ...f, ...patch }))
  const toggleTag = (tag: string) =>
    update({
      tags: filters.tags.includes(tag)
        ? filters.tags.filter((t) => t !== tag)
        : [...filters.tags, tag],
    })
  const tags = Object.entries(meta.tags).filter(
    ([id]) => state.settings.showAdult || id !== 'adult',
  )

  return (
    <div className="panel filter-panel">
      <label className="field">
        搜尋
        <input
          type="text"
          value={filters.query}
          placeholder="名稱、簡介、開發商、標籤"
          onChange={(e) => update({ query: e.target.value })}
        />
      </label>
      <label className="field">
        排序
        <select value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })}>
          {SORTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <div className="field" role="group" aria-label="標籤">
        標籤
        <div className="row">
          {(['all', 'any'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={filters.tagMode === mode}
              onClick={() => update({ tagMode: mode })}
            >
              {mode === 'all' ? '符合全部' : '符合任一'}
            </button>
          ))}
        </div>
        <div className="tag-list">
          {tags.map(([id, zh]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filters.tags.includes(id)}
              onClick={() => toggleTag(id)}
            >
              {zh}
            </button>
          ))}
        </div>
      </div>
      <div className="field" role="group" aria-label="價格區間">
        價格區間
        <div className="price-range">
          {(['minPrice', 'maxPrice'] as const).map((key) => (
            <input
              key={key}
              type="number"
              min={0}
              aria-label={key === 'minPrice' ? '最低價' : '最高價'}
              placeholder={key === 'minPrice' ? '最低' : '最高'}
              value={filters[key] ?? ''}
              onChange={(e) => update({ [key]: toPrice(e.target.value) })}
            />
          ))}
        </div>
      </div>
      <label className="field">
        評價下限
        <select
          value={filters.minRating ?? ''}
          onChange={(e) => update({ minRating: e.target.value || null })}
        >
          <option value="">不限</option>
          {meta.ratingLevels.map((l) => (
            <option key={l.id} value={l.id}>{l.zh}以上</option>
          ))}
        </select>
      </label>
      {TOGGLES.map(([key, label]) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={filters[key]}
            onChange={(e) => update({ [key]: e.target.checked })}
          />{' '}
          {label}
        </label>
      ))}
      <button type="button" onClick={() => setFilters(defaultFilters)}>清除條件</button>
    </div>
  )
}
