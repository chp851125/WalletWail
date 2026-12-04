import type { ReactNode } from 'react'

interface Props {
  title: string
  link?: { href: string; label: string; onClick?: () => void }
  children: ReactNode
}

export function Section({ title, link, children }: Props) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>{title}</h2>
        {link && <a href={link.href} onClick={link.onClick}>{link.label}</a>}
      </div>
      {children}
    </section>
  )
}
