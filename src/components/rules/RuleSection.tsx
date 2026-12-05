import type { ReactNode } from 'react'

export const headingId = (id: string) => `rules-${id}`

interface Props {
  id: string
  title: string
  children: ReactNode
}

export function RuleSection({ id, title, children }: Props) {
  return (
    <section className="panel" aria-labelledby={headingId(id)}>
      {/* tabIndex -1：目錄捲動後把焦點移到標題，鍵盤可從這裡接著操作 */}
      <h2 id={headingId(id)} tabIndex={-1}>{title}</h2>
      {children}
    </section>
  )
}
