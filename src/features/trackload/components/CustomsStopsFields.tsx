import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormField } from '@/shared/components/FormField'
import { IconButton } from '@/shared/components/IconButton'
import type { FormErrors, StopDraft } from '../utils/newLoadDraft'

type CustomsStopsFieldsProps = {
  stops: StopDraft[]
  errors: FormErrors
  onAdd: () => void
  onChange: (key: string, change: Partial<StopDraft>) => void
  onRemove: (key: string) => void
}

// Las aduanas del recorrido, en orden. Una fila por aduana, y un botón para sumar otra.
export function CustomsStopsFields({ stops, errors, onAdd, onChange, onRemove }: CustomsStopsFieldsProps) {
  return (
    <div className="grid gap-3">
      {/* key={stop.key}: si usáramos el índice y borrás la primera, React le pasaría sus datos a la de abajo */}
      {stops.map((stop, i) => (
        <div
          key={stop.key}
          className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[2rem_1fr_10rem_13rem_auto] sm:items-start"
        >
          <span className="grid size-7 place-content-center rounded-full bg-muted text-xs font-semibold sm:mt-7">
            {i + 1}
          </span>
          <FormField id={`stop-${stop.key}-office`} label="Aduana" required error={errors[`stops.${stop.key}.office`]}>
            <Input
              id={`stop-${stop.key}-office`}
              aria-invalid={errors[`stops.${stop.key}.office`] ? true : undefined}
              value={stop.office}
              onChange={(e) => onChange(stop.key, { office: e.target.value })}
              placeholder="Aduana Los Horcones"
            />
          </FormField>
          <FormField id={`stop-${stop.key}-country`} label="País" required error={errors[`stops.${stop.key}.country`]}>
            <Input
              id={`stop-${stop.key}-country`}
              aria-invalid={errors[`stops.${stop.key}.country`] ? true : undefined}
              value={stop.country}
              onChange={(e) => onChange(stop.key, { country: e.target.value })}
              placeholder="Argentina"
            />
          </FormField>
          <FormField
            id={`stop-${stop.key}-expected`}
            label="Llegada esperada"
            required
            error={errors[`stops.${stop.key}.expectedAt`]}
          >
            <Input
              id={`stop-${stop.key}-expected`}
              aria-invalid={errors[`stops.${stop.key}.expectedAt`] ? true : undefined}
              type="datetime-local"
              value={stop.expectedAt}
              onChange={(e) => onChange(stop.key, { expectedAt: e.target.value })}
            />
          </FormField>
          <IconButton
            label={`Quitar la aduana ${i + 1}`}
            onClick={() => onRemove(stop.key)}
            className="justify-self-end sm:mt-6"
          >
            <Trash2 />
          </IconButton>
        </div>
      ))}
      {errors.stops && <p className="text-sm text-red-600">{errors.stops}</p>}
      <Button type="button" variant="outline" size="sm" className="w-fit" onClick={onAdd}>
        <Plus />
        Agregar aduana
      </Button>
    </div>
  )
}