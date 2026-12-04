import { useMemo, useState } from 'react'
import { useUi } from '../app/UiContext.tsx'
import { useStoreCtx } from '../app/useStoreCtx.ts'
import { GameGrid } from '../components/GameGrid.tsx'
import { Section } from '../components/Section.tsx'
import { boneSections, type BoneOptions, type BoneSort } from '../store/bone.ts'
import type { StoreItem } from '../store/filters.ts'
import { activeEvents } from '../store/home.ts'

const PAGE_SIZE = 24

const SORTS: [BoneSort, string][] = [
  ['discount', '折扣最多'],
  ['price', '價格低到高'],
  ['rating', '評價最好'],
  ['popular', '熱門（評價數）'],
]

const TOGGLES = [
  ['hideOwned', '隱藏已擁有'],
  ['lowOnly', '只看史低'],
] as const

function BoneList({ title, items, resetKey }: {
  title: string
  items: StoreItem[]
  resetKey: BoneOptions
}) {
  // 篩選條件一變就回到前 24 款
  const [page, setPage] = useState({ key: resetKey, count: PAGE_SIZE })
  const count = page.key === resetKey ? page.count : PAGE_SIZE
  return (
    <Section title={`${title} · ${items.length} 款`}>
      {items.length === 0 && <p className="muted">目前沒有符合條件的遊戲</p>}
      <GameGrid games={items.slice(0, count).map((i) => i.game)} />
      {items.length > count && (
        <p className="browse-all">
          <button type="button" onClick={() => setPage({ key: resetKey, count: count + PAGE_SIZE })}>
            顯示更多
          </button>
        </p>
      )}
    </Section>
  )
}

export function BonePage() {
  const ctx = useStoreCtx()
  const { boneOptions, setBoneOptions } = useUi()
  const { meta } = ctx.env
  const { showAdult } = ctx.state.settings
  const { bone, mega } = meta.pricing.levels
  const events = activeEvents(ctx)
  const tags = Object.entries(meta.tags).filter(([id]) => showAdult || id !== 'adult')
  // 成人向關閉時，先前選的成人向標籤不生效
  const tag = !showAdult && boneOptions.tag === 'adult' ? null : boneOptions.tag
  const update = (patch: Partial<BoneOptions>) => setBoneOptions((o) => ({ ...o, ...patch }))

  const sections = useMemo(
    () => boneSections(ctx, { ...boneOptions, tag }),
    [boneOptions, tag, ctx.env, ctx.state.today, ctx.state.purchases, showAdult],
  )

  return (
    <main className="page page-wide">
      {events.length > 0 && (
        <div className="event-banner">
          {events.map((e) => (
            <strong key={e.zh}>{e.zh}進行中 · 剩 {e.daysLeft} 天</strong>
          ))}
        </div>
      )}
      <h1>骨折列表</h1>
      <p className="muted">折扣 {bone}% 以上的遊戲，每天更新</p>
      <p>今天共 {sections.total} 款骨折</p>
      <div className="panel row bone-controls">
        <label>
          排序{' '}
          <select
            value={boneOptions.sort}
            onChange={(e) => update({ sort: e.target.value as BoneSort })}
          >
            {SORTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label>
          標籤{' '}
          <select value={tag ?? ''} onChange={(e) => update({ tag: e.target.value || null })}>
            <option value="">全部標籤</option>
            {tags.map(([id, zh]) => <option key={id} value={id}>{zh}</option>)}
          </select>
        </label>
        {TOGGLES.map(([key, label]) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={boneOptions[key]}
              onChange={(e) => update({ [key]: e.target.checked })}
            />{' '}
            {label}
          </label>
        ))}
      </div>
      <BoneList title={`神骨折（${mega}% 以上）`} items={sections.mega} resetKey={boneOptions} />
      <BoneList title={`骨折（${bone}–${mega - 1}%）`} items={sections.bone} resetKey={boneOptions} />
    </main>
  )
}
