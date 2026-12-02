import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { OUTCOME_FILTERS } from '../constants'
import type { LoadOutcome } from '../types'
import { ALL_OUTCOMES, toggleOutcome } from '../utils/filterHistory'

type OutcomeFilterProps = {
  value: LoadOutcome[]
  counts: Record<LoadOutcome, number>
  onChange: (value: LoadOutcome[]) => void
}

// Checkboxes: tildás la combinación que quieras (por ej. Entregados + Incidentes) y eso es lo que se ve y se exporta.
export function OutcomeFilter({ value, counts, onChange }: OutcomeFilterProps) {
  const allChecked = value.length === ALL_OUTCOMES.length
  const total = ALL_OUTCOMES.reduce((sum, outcome) => sum + counts[outcome], 0)

  return (
    <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <legend className="sr-only">Filtrar por resultado</legend>
      <Label className="font-normal">
        {/* "Todos" tilda o destilda todos de una */}
        <Checkbox checked={allChecked} onCheckedChange={() => onChange(allChecked ? [] : ALL_OUTCOMES)} />
        Todos <span className="text-muted-foreground">({total})</span>
      </Label>
      {ALL_OUTCOMES.map((outcome) => (
        <Label key={outcome} className="font-normal">
          <Checkbox checked={value.includes(outcome)} onCheckedChange={() => onChange(toggleOutcome(value, outcome))} />
          {OUTCOME_FILTERS[outcome]} <span className="text-muted-foreground">({counts[outcome]})</span>
        </Label>
      ))}
    </fieldset>
  )
}