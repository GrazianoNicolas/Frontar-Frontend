import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { FilterSelect } from '@/shared/components/FilterSelect'
import { OUTCOME_LABELS } from '../constants'
import type { DateRange, LoadOutcome } from '../types'
import { monthRange } from '../utils/dateRange'
import type { HistoryFilters as Filters } from '../utils/filterHistory'

type HistoryFiltersProps = {
  range: DateRange
  onRangeChange: (range: DateRange) => void
  filters: Filters
  onFiltersChange: (filters: Filters) => void
  carrierOptions: { value: string; label: string }[]
}

const OUTCOME_OPTIONS: { value: LoadOutcome | 'all'; label: string }[] = [
  { value: 'all', label: 'Todos los resultados' },
  ...(Object.keys(OUTCOME_LABELS) as LoadOutcome[]).map((value) => ({ value, label: OUTCOME_LABELS[value] })),
]

// Desde / hasta (con atajos para el mes) y dos desplegables: resultado y transportista.
export function HistoryFilters({
  range,
  onRangeChange,
  filters,
  onFiltersChange,
  carrierOptions,
}: HistoryFiltersProps) {
  const today = new Date()
  const shortcuts = [
    { label: 'Este mes', range: monthRange(today, 0) },
    { label: 'Mes pasado', range: monthRange(today, -1) },
  ]

  return (
    <div className="grid gap-3 rounded-xl border bg-background p-4 lg:grid-cols-[auto_auto_1fr_1fr] lg:items-end">
      <div className="grid gap-2">
        <Label htmlFor="history-from">Desde</Label>
        <Input
          id="history-from"
          type="date"
          value={range.from}
          max={range.to}
          onChange={(event) => event.target.value && onRangeChange({ ...range, from: event.target.value })}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="history-to">Hasta</Label>
        <Input
          id="history-to"
          type="date"
          value={range.to}
          min={range.from}
          onChange={(event) => event.target.value && onRangeChange({ ...range, to: event.target.value })}
        />
      </div>
      <FilterSelect
        label="Resultado"
        value={filters.outcome}
        options={OUTCOME_OPTIONS}
        onChange={(outcome) => onFiltersChange({ ...filters, outcome })}
      />
      <FilterSelect
        label="Transportista"
        value={filters.carrier}
        options={[{ value: 'all', label: 'Todos los transportistas' }, ...carrierOptions]}
        onChange={(carrier) => onFiltersChange({ ...filters, carrier })}
      />
      <div className="flex flex-wrap gap-2 lg:col-span-4">
        {shortcuts.map((shortcut) => {
          const active = shortcut.range.from === range.from && shortcut.range.to === range.to
          return (
            <Button
              key={shortcut.label}
              size="sm"
              variant={active ? 'secondary' : 'ghost'}
              aria-pressed={active}
              onClick={() => onRangeChange(shortcut.range)}
            >
              {shortcut.label}
            </Button>
          )
        })}
      </div>
    </div>
  )
}