import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FilterSelect } from '@/shared/components/FilterSelect'
import { FormField } from '@/shared/components/FormField'
import { IconButton } from '@/shared/components/IconButton'
import { INCOTERMS } from '../constants'
import type { FormErrors, WaybillDraft } from '../utils/newLoadDraft'
import { FilePicker } from './FilePicker'

type WaybillsFieldsProps = {
  waybills: WaybillDraft[]
  errors: FormErrors
  onAdd: () => void
  onChange: (key: string, change: Partial<WaybillDraft>) => void
  onRemove: (key: string) => void
}

const INCOTERM_OPTIONS = INCOTERMS.map((value) => ({ value, label: value }))

// Las cartas de porte del MIC. Igual que las aduanas: una caja por CRT y un botón para sumar otra.
export function WaybillsFields({ waybills, errors, onAdd, onChange, onRemove }: WaybillsFieldsProps) {
  return (
    <div className="grid gap-3">
      {waybills.map((w, i) => {
        // Un atajo para no repetir lo mismo en los seis campos.
        const id = (field: string) => `waybill-${w.key}-${field}`
        const error = (field: keyof WaybillDraft) => errors[`waybills.${w.key}.${field}`]
        return (
          <fieldset key={w.key} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-6">
            <legend className="sr-only">CRT {i + 1}</legend>
            <div className="flex items-center justify-between sm:col-span-6">
              <span className="text-sm font-semibold">CRT {i + 1}</span>
              {waybills.length > 1 && (
                <IconButton label={`Quitar la CRT ${i + 1}`} onClick={() => onRemove(w.key)}>
                  <Trash2 />
                </IconButton>
              )}
            </div>
            <FormField id={id('number')} label="Número" required error={error('number')} className="sm:col-span-2">
              <Input
                id={id('number')}
                aria-invalid={error('number') ? true : undefined}
                value={w.number}
                onChange={(e) => onChange(w.key, { number: e.target.value })}
                placeholder="CRT-1001"
              />
            </FormField>
            <FormField id={id('goods')} label="Mercadería" required error={error('goods')} className="sm:col-span-4">
              <Input
                id={id('goods')}
                aria-invalid={error('goods') ? true : undefined}
                value={w.goods}
                onChange={(e) => onChange(w.key, { goods: e.target.value })}
                placeholder="Uva de mesa"
              />
            </FormField>
            <FormField id={id('packages')} label="Bultos" required error={error('packages')} className="sm:col-span-1">
              <Input
                id={id('packages')}
                aria-invalid={error('packages') ? true : undefined}
                type="number"
                min={1}
                inputMode="numeric"
                value={w.packages}
                onChange={(e) => onChange(w.key, { packages: e.target.value })}
              />
            </FormField>
            <FormField
              id={id('weightKg')}
              label="Peso (kg)"
              required
              error={error('weightKg')}
              className="sm:col-span-2"
            >
              <Input
                id={id('weightKg')}
                aria-invalid={error('weightKg') ? true : undefined}
                type="number"
                min={1}
                inputMode="numeric"
                value={w.weightKg}
                onChange={(e) => onChange(w.key, { weightKg: e.target.value })}
              />
            </FormField>
            <FormField
              id={id('valueUsd')}
              label="Valor (USD)"
              required
              error={error('valueUsd')}
              className="sm:col-span-2"
            >
              <Input
                id={id('valueUsd')}
                aria-invalid={error('valueUsd') ? true : undefined}
                type="number"
                min={0}
                inputMode="numeric"
                value={w.valueUsd}
                onChange={(e) => onChange(w.key, { valueUsd: e.target.value })}
              />
            </FormField>
            <FormField id={id('incoterm')} label="Incoterm" className="sm:col-span-1">
              <FilterSelect
                label="Incoterm"
                value={w.incoterm}
                options={INCOTERM_OPTIONS}
                onChange={(incoterm) => onChange(w.key, { incoterm })}
              />
            </FormField>
            <div className="sm:col-span-6">
              <FilePicker
                label={`Archivos de la CRT ${i + 1}`}
                files={w.files}
                onChange={(files) => onChange(w.key, { files })}
              />
            </div>
          </fieldset>
        )
      })}
      {errors.waybills && <p className="text-sm text-red-600">{errors.waybills}</p>}
      <Button type="button" variant="outline" size="sm" className="w-fit" onClick={onAdd}>
        <Plus />
        Agregar CRT
      </Button>
    </div>
  )
}