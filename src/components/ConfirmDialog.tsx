import { useEffect, useId, useRef } from 'react'
import type { ConfirmOptions } from '../app/DialogContext.tsx'

interface Props extends ConfirmOptions {
  onClose: (ok: boolean) => void
}

export function ConfirmDialog({
  title,
  message,
  confirmText = '確認',
  cancelText = '取消',
  tone = 'default',
  onClose,
}: Props) {
  const titleId = useId()
  const panel = useRef<HTMLDivElement>(null)
  const cancelBtn = useRef<HTMLButtonElement>(null)
  const confirmBtn = useRef<HTMLButtonElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const danger = tone === 'danger'

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ;(danger ? cancelBtn : confirmBtn).current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRef.current(false)
      } else if (e.key === 'Enter') {
        // 焦點在按鈕上時交給按鈕本身，避免「取消」被 Enter 當成確認
        if (e.target instanceof HTMLButtonElement) return
        e.preventDefault()
        closeRef.current(true)
      } else if (e.key === 'Tab') {
        const items = panel.current?.querySelectorAll<HTMLElement>('button')
        if (!items || items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        const active = document.activeElement
        if (!panel.current?.contains(active)) {
          e.preventDefault()
          first.focus()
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
  }, [danger])

  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose(false)}>
      <div
        ref={panel}
        className="dialog-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <h2 id={titleId}>{title}</h2>
        <div className="dialog-body">{message}</div>
        <div className="dialog-actions">
          <button ref={cancelBtn} type="button" onClick={() => onClose(false)}>{cancelText}</button>
          <button
            ref={confirmBtn}
            type="button"
            className={danger ? 'danger-solid' : 'primary'}
            onClick={() => onClose(true)}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
