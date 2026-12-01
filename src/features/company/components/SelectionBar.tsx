import { RotateCcw, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

type SelectionBarProps = {
  count: number
  mode: 'delete' | 'reactivate' // en "Activas" se borra; en "Borradas" se reactiva
  onAction: () => void
  onClear: () => void
}

// Aparece arriba de la lista cuando tildaste al menos una empresa.
export function SelectionBar({ count, mode, onAction, onClear }: SelectionBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand/20 bg-brand/5 px-4 py-2">
      <p className="text-sm font-medium">
        {count} {count === 1 ? 'seleccionada' : 'seleccionadas'}
      </p>
      <div className="ml-auto flex gap-2">
        <Button variant="ghost" size="sm" onClick={onClear}>
          <X />
          Quitar selección
        </Button>
        {mode === 'delete' ? (
          <Button variant="destructive" size="sm" onClick={onAction}>
            <Trash2 />
            Borrar
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={onAction}>
            <RotateCcw />
            Reactivar
          </Button>
        )}
      </div>
    </div>
  )
}