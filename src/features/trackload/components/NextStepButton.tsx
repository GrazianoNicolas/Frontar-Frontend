import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NEXT_STEP_LABELS } from '../constants'
import type { NextStep } from '../types'

type NextStepButtonProps = {
  step: NextStep
  onAdvance: () => Promise<void>
  withLabel?: boolean // true: "Siguiente: Ingreso a Aduana Los Horcones"; si no, sólo "Siguiente"
}

// "Siguiente": avanza el viaje un paso. No se elige el estado: el servidor sabe qué sigue y guarda la hora.
export function NextStepButton({ step, onAdvance, withLabel = false }: NextStepButtonProps) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const text = `${NEXT_STEP_LABELS[step.kind]} ${step.place}`

  async function handleClick() {
    setSaving(true)
    setError(undefined)
    try {
      await onAdvance()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo avanzar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-1">
      <Button size="sm" disabled={saving} onClick={handleClick} aria-label={`Siguiente: ${text}`}>
        {saving ? 'Guardando…' : withLabel ? `Siguiente: ${text}` : 'Siguiente'}
        {!saving && <ArrowRight />}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}