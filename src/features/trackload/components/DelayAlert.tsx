import { AlertTriangle } from 'lucide-react'
import { DELAY_LABELS } from '../constants'
import type { Delay } from '../types'
import { formatDateTime, formatHours } from '../utils/format'

type DelayAlertProps = {
  delay: Delay
}

// El aviso grande arriba del MIC o del CRT cuando está atrasado.
export function DelayAlert({ delay }: DelayAlertProps) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
      <AlertTriangle className="mt-0.5 size-5 shrink-0" />
      <div>
        <p className="font-semibold">
            {delay.place ? `No llegó a la ${delay.place}` : DELAY_LABELS[delay.kind]}: {formatHours(delay.hours)} de atraso
        </p>
        <p className="text-sm">Tenía que llegar el {formatDateTime(delay.expectedAt)}</p>
      </div>
    </div>
  )
}