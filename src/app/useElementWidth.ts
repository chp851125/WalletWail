import { useLayoutEffect, useRef, useState } from 'react'

// 讓 SVG 依容器實際寬度繪製；量不到時用 fallback
export function useElementWidth<T extends HTMLElement>(fallback = 640, min = 320) {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(fallback)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const apply = (w: number) => {
      if (w > 0) setWidth(Math.max(min, Math.floor(w)))
    }
    apply(el.getBoundingClientRect().width)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => apply(entry.contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [min])

  return [ref, width] as const
}
