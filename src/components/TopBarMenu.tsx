import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useRunActions } from '../app/useRunActions.ts'

const FOCUSABLE = 'a[href], button, input, select, textarea, label, [tabindex]'

export function TopBarMenu() {
  const { settle, reset } = useRunActions()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const items = () => [...(menu.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]

  const close = () => {
    setOpen(false)
    trigger.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    items()[0]?.focus()
    // 用 click：此時焦點已依點擊目標移動；點到其他控制項就不搶回焦點
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element
      if (root.current?.contains(target)) return
      setOpen(false)
      if (!target.closest(FOCUSABLE)) trigger.current?.focus()
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [open])

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) return
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'Tab') {
      close()
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const list = items()
      const index = list.indexOf(document.activeElement as HTMLButtonElement)
      const step = e.key === 'ArrowDown' ? 1 : -1
      list[(index + step + list.length) % list.length]?.focus()
    }
  }

  // 先把焦點還給按鈕，對話框關閉後才會回到這裡
  const select = (action: () => void) => () => {
    close()
    action()
  }

  return (
    <div ref={root} className="topbar-menu" data-no-shortcut onKeyDown={onKeyDown}>
      <button
        ref={trigger}
        type="button"
        className="menu-trigger"
        aria-label="更多"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
          <circle cx="3" cy="9" r="1.8" />
          <circle cx="9" cy="9" r="1.8" />
          <circle cx="15" cy="9" r="1.8" />
        </svg>
      </button>
      {open && (
        <div ref={menu} className="menu-list" role="menu" aria-label="更多">
          <button type="button" role="menuitem" onClick={select(settle)}>結算</button>
          <button type="button" role="menuitem" className="menu-danger" onClick={select(reset)}>
            重置
          </button>
        </div>
      )}
    </div>
  )
}
