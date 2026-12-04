import { useRef } from 'react'
import type { ConfirmOptions } from '../app/DialogContext.tsx'
import { ModalShell } from './ModalShell.tsx'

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
  const cancelBtn = useRef<HTMLButtonElement>(null)
  const confirmBtn = useRef<HTMLButtonElement>(null)
  const danger = tone === 'danger'

  return (
    <ModalShell
      title={title}
      initialFocus={danger ? cancelBtn : confirmBtn}
      onEscape={() => onClose(false)}
      onEnter={() => onClose(true)}
      onBackdrop={() => onClose(false)}
      actions={
        <>
          <button ref={cancelBtn} type="button" onClick={() => onClose(false)}>{cancelText}</button>
          <button
            ref={confirmBtn}
            type="button"
            className={danger ? 'danger-solid' : 'primary'}
            onClick={() => onClose(true)}
          >
            {confirmText}
          </button>
        </>
      }
    >
      {message}
    </ModalShell>
  )
}
