import type { ReactNode } from 'react'

interface Props {
  title: string
  step: number
  children?: ReactNode
}

export function Placeholder({ title, step, children }: Props) {
  return (
    <main className="page">
      <h1>{title}</h1>
      <p className="muted">此頁將在 Step {step} 完成</p>
      {children}
    </main>
  )
}
