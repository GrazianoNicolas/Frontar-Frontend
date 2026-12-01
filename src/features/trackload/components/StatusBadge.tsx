import { cn } from '@/lib/utils'
import { STATUS_LABELS } from '../constants'
import type { LoadStatus } from '../types'

const STYLES: Record<LoadStatus, { className: string; dot: string }> = {
  in_transit: { className: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  customs: { className: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  delivered: { className: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' },
}

type StatusBadgeProps = {
  status: LoadStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { className, dot } = STYLES[status]

  return (
    <span
      className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap', className)}
    >
      <span className={cn('size-1.5 rounded-full', dot)} />
      {STATUS_LABELS[status]}
    </span>
  )
}