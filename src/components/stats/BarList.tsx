export interface BarItem {
  label: string
  value: number
  secondary?: string
}

export function BarList({ items }: { items: BarItem[] }) {
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className="bar-list">
      {items.map((item) => (
        <li key={item.label}>
          <span className="bar-label">{item.label}</span>
          <span className="bar-track" aria-hidden="true">
            <span className="bar-fill" style={{ width: `${(item.value / max) * 100}%` }} />
          </span>
          <span className="bar-value">
            {item.value} 款
            {item.secondary && <small className="muted">{item.secondary}</small>}
          </span>
        </li>
      ))}
    </ul>
  )
}
