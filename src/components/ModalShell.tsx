import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'

interface Props {
  title: string
  children: ReactNode
  actions: ReactNode
  initialFocus: RefObject<HTMLButtonElement | null>
  onEscape: () => void
  onEnter?: () => void
  onBackdrop?: () => void
}

export function ModalShell(props: Props) {
  const titleId = useId()
  const panel = useRef<HTMLDivElement>(null)
  const latest = useRef(props)
  latest.current = props

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    latest.current.initialFocus.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        latest.current.onEscape()
      } else if (e.key === 'Enter') {
        // 焦點在按鈕上時交給按鈕本身，避免「取消」被 Enter 當成確認
        if (e.target instanceof HTMLButtonElement || !latest.current.onEnter) return
        e.preventDefault()
        latest.current.onEnter()
      } else if (e.key === 'Tab') {
        const items = panel.current?.querySelectorAll<HTMLElement>('button')
        if (!items || items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        const active = document.activeElement
        if (!panel.current?.contains(active) || active === panel.current) {
          e.preventDefault()
          ;(e.shiftKey ? last : first).focus()
        } else if (e.shiftKey && active === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && active === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    // capture：搶在 TopBar 快捷鍵之前處理
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = overflow
      opener?.focus()
    }
  }, [])

  // data-no-shortcut 與 tabIndex：點對話框內文字後，方向鍵不會在背後前進一天
  return (
    <div
      className="dialog-backdrop"
      data-no-shortcut
      onMouseDown={(e) => {
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        props.onBackdrop?.()
      }}
    >
      <div
        ref={panel}
        className="dialog-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <h2 id={titleId}>{props.title}</h2>
        <div className="dialog-body">{props.children}</div>
        <div className="dialog-actions">{props.actions}</div>
      </div>
    </div>
  )
}
