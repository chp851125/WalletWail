import { useUi } from '../app/UiContext.tsx'

export function NoticeToast() {
  const { notice } = useUi()
  // 容器常駐，螢幕閱讀器才會朗讀後續內容
  return (
    <div className="notice-area" role="status" aria-live="polite">
      {notice && <div className={`notice notice-${notice.kind}`}>{notice.text}</div>}
    </div>
  )
}
