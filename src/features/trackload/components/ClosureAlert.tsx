import { Ban, CircleAlert, CircleHelp } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { OUTCOME_LABELS } from '../constants'
import type { ClosureReason, LoadClosure } from '../types'
import { formatDateTime } from '../utils/format'

const STYLES: Record<ClosureReason, { Icon: LucideIcon; className: string }> = {
  voided: { Icon: Ban, className: 'border-zinc-200 bg-zinc-50 text-zinc-700' },
  incident: { Icon: CircleAlert, className: 'border-red-200 bg-red-50 text-red-800' },
  other: { Icon: CircleHelp, className: 'border-violet-200 bg-violet-50 text-violet-800' },
}

// El aviso arriba del MIC cuando se cerró a mano: por qué, cuándo y quién.
export function ClosureAlert({ closure }: { closure: LoadClosure }) {
  const { Icon, className } = STYLES[closure.reason]
  return (
    <div role="status" className={cn('flex items-start gap-3 rounded-xl border p-4', className)}>
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div className="grid gap-1">
        <p className="font-semibold">Finalizado: {OUTCOME_LABELS[closure.reason].toLowerCase()}</p>
        <p className="text-sm">{closure.note}</p>
        <p className="text-xs opacity-80">
          {formatDateTime(closure.closedAt)} · {closure.closedBy}
        </p>
      </div>
    </div>
  )
}