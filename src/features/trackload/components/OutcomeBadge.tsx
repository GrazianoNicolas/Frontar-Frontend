import { cn } from '@/lib/utils'
import { OUTCOME_LABELS } from '../constants'
import type { LoadOutcome } from '../types'

const STYLES: Record<LoadOutcome, string> = {
  delivered: 'bg-slate-100 text-slate-700',
  voided: 'bg-zinc-100 text-zinc-500 line-through decoration-zinc-400',
  incident: 'bg-red-50 text-red-700',
  other: 'bg-violet-50 text-violet-700',
}

// Cómo terminó el viaje. Es como StatusBadge, pero para los que ya cerraron.
export function OutcomeBadge({ outcome }: { outcome: LoadOutcome }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap',
        STYLES[outcome],
      )}
    >
      {OUTCOME_LABELS[outcome]}
    </span>
  )
}