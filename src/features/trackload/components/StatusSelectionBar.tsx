import { useState } from 'react'
import { ArrowRight, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { LoadStatus } from '../types'
import { ChangeStatusMenu } from './ChangeStatusMenu'

type StatusSelectionBarProps = {
  count: number
  noun: [string, string] // singular y plural: ['carga', 'cargas'] o ['CRT', 'CRT']
  onChangeStatus?: (status: LoadStatus) => Promise<void> // las CRT: se elige el estado
  onAdvance?: () => Promise<void> // los MIC: cada uno avanza a su próximo paso
  onClear: () => void
}

// Aparece cuando tildaste algo. Cambia el estado de todo lo tildado de una vez.
export function StatusSelectionBar({ count, noun, onChangeStatus, onAdvance, onClear }: StatusSelectionBarProps) {
  const [saving, setSaving] = useState(false)

  async function run(action: () => Promise<void>) {
    setSaving(true)
    try {
      await action()
      onClear()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand/20 bg-brand/5 px-4 py-2">
      <p className="text-sm font-medium">
        {count} {count === 1 ? noun[0] : noun[1]} {count === 1 ? 'seleccionada' : 'seleccionadas'}
      </p>
      <div className="ml-auto flex gap-2">
        <Button variant="ghost" size="sm" onClick={onClear}>
          <X />
          Quitar selección
        </Button>
        {onAdvance && (
          <Button size="sm" disabled={saving} onClick={() => run(onAdvance)}>
            Siguiente paso
            <ArrowRight />
          </Button>
        )}
        {onChangeStatus && (
          <ChangeStatusMenu disabled={saving} onChange={(status) => run(() => onChangeStatus(status))} />
        )}
      </div>
    </div>
  )
}