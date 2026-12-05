import { Component, type ReactNode } from 'react'

const MAX_MESSAGE = 200

export class ErrorBoundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state: { message: string | null } = { message: null }

  static getDerivedStateFromError(error: unknown) {
    const text = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
    return { message: text.slice(0, MAX_MESSAGE) }
  }

  render() {
    if (this.state.message === null) return this.props.children
    return (
      <main className="page">
        <div role="alert">
          <h1>出了點問題</h1>
          <p className="muted"><code>{this.state.message}</code></p>
        </div>
        <div className="row">
          <button type="button" className="primary" onClick={() => window.location.reload()}>
            重新整理
          </button>
          {/* 不帶 hash 的網址會整頁重新載入 */}
          <button type="button" onClick={() => window.location.replace(import.meta.env.BASE_URL)}>
            回到開局畫面
          </button>
        </div>
      </main>
    )
  }
}
