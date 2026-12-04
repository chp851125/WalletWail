import type { ConfirmOptions } from './DialogContext.tsx'

export const SETTLE_CONFIRM: ConfirmOptions = {
  title: '現在結算？',
  message: '結算後就不能再購買或退款。',
  confirmText: '結算',
  tone: 'default',
}

export const RESET_CONFIRM: ConfirmOptions = {
  title: '重置所有進度？',
  message: '所有購買、願望單與統計都會清除，並回到開局畫面。',
  confirmText: '重置',
  tone: 'danger',
}
