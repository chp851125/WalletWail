import { focusMain } from '../app/mainFocus.ts'

export function SkipLink() {
  // 網址的 hash 是路由，不能真的跳錨點
  return (
    <a
      className="skip-link"
      href="#main"
      onClick={(e) => {
        e.preventDefault()
        focusMain()
        document.querySelector('main')?.scrollIntoView()
      }}
    >
      跳到主要內容
    </a>
  )
}
