import type { lowStatus } from '../store/detail.ts'

type Props = Pick<ReturnType<typeof lowStatus>, 'status' | 'lowest'>

export function StatusBadge({ status, lowest }: Props) {
  const text =
    status === 'low' ? '史低'
      : status === 'near' ? '接近史低'
        : lowest.discount === 0 ? '尚無特賣紀錄' : '非史低'
  return <span className={`status-badge status-${status}`}>{text}</span>
}
