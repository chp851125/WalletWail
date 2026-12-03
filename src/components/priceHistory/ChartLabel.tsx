import { textWidth } from '../../store/chartMath.ts'

interface Props {
  x: number
  y: number
  text: string
  className: string
  anchor?: 'start' | 'middle' | 'end'
}

const SIZE = 10
const PAD_X = 3
const SHIFT = { start: 0, middle: 0.5, end: 1 }

// 帶半透明底的圖內標籤
export function ChartLabel({ x, y, text, className, anchor = 'start' }: Props) {
  const w = textWidth(text, SIZE)
  return (
    <g>
      <rect
        className="ph-label-bg"
        x={x - w * SHIFT[anchor] - PAD_X}
        y={y - SIZE}
        width={w + PAD_X * 2}
        height={SIZE + 4}
        rx={2}
      />
      <text className={className} x={x} y={y} textAnchor={anchor}>{text}</text>
    </g>
  )
}
