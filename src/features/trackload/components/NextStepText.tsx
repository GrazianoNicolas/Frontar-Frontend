import { CheckCircle2 } from 'lucide-react'
import { NEXT_STEP_LABELS } from '../constants'
import type { NextStep } from '../types'

// "Próximo paso: Ingreso a Aduana Los Horcones", o "Viaje terminado" si ya se entregó.
export function NextStepText({ step }: { step: NextStep | null | undefined }) {
  if (!step) {
    return (
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <CheckCircle2 className="size-4 text-emerald-600" />
        Viaje terminado
      </span>
    )
  }
  return (
    <span className="min-w-0">
      <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">Próximo paso</span>
      <span className="line-clamp-2 font-medium">
        {NEXT_STEP_LABELS[step.kind]} {step.place}
      </span>
    </span>
  )
}