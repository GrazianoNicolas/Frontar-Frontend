import { AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DELAY_LABELS, SEVERE_DELAY_HOURS } from '../constants'
import type { Delay } from '../types'
import { formatHours } from '../utils/format'

type DelayBadgeProps = {
  delay: Delay
}

// "No llegó a la aduana · 8 h": naranja si es poco, rojo si pasa de SEVERE_DELAY_HOURS.
export function DelayBadge({ delay }: DelayBadgeProps) {
  const severe = delay.hours >= SEVERE_DELAY_HOURS

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium',
        severe ? 'bg-red-50 text-red-700' : 'bg-orange-50 text-orange-700',
      )}
    >
      <AlertTriangle className="size-3.5 shrink-0" />
      {DELAY_LABELS[delay.kind]} · {formatHours(delay.hours)}
    </span>
  )
}