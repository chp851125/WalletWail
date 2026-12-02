import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'

export interface ConfirmOptions {
  title: string
  message: ReactNode
  confirmText?: string
  cancelText?: string
  tone?: 'default' | 'danger'
}

type Confirm = (opts: ConfirmOptions) => Promise<boolean>

interface Pending {
  opts: ConfirmOptions
  resolve: (ok: boolean) => void
}

const DialogContext = createContext<Confirm | null>(null)

export function DialogProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null)
  const current = useRef<Pending | null>(null)

  const confirm = useCallback<Confirm>(
    (opts) =>
      new Promise<boolean>((resolve) => {
        current.current?.resolve(false) // 一次只會有一個對話框
        const next = { opts, resolve }
        current.current = next
        setPending(next)
      }),
    [],
  )

  const close = (ok: boolean) => {
    const p = current.current
    if (!p) return
    current.current = null
    setPending(null)
    p.resolve(ok)
  }

  return (
    <DialogContext.Provider value={confirm}>
      {children}
      {pending && <ConfirmDialog {...pending.opts} onClose={close} />}
    </DialogContext.Provider>
  )
}

export function useConfirm(): Confirm {
  const ctx = useContext(DialogContext)
  if (!ctx) throw new Error('useConfirm 必須在 DialogProvider 內使用')
  return ctx
}
