import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import type { Selection } from '@/shared/hooks/useSelection'
import type { HistoryItem } from '../types'
import { formatDate } from '../utils/format'
import { OutcomeBadge } from './OutcomeBadge'

type HistoryCardsProps = {
  items: HistoryItem[]
  selection: Selection
}

// El historial en el celular: una tarjeta chica por MIC, con su check a la izquierda.
// El check va afuera del Link: un checkbox adentro de un link haría las dos cosas a la vez (tildar y navegar).
export function HistoryCards({ items, selection }: HistoryCardsProps) {
  return (
    <ul className="grid gap-2">
      {items.map((item) => (
        <li
          key={item.id}
          className={cn(
            'flex gap-3 rounded-xl border bg-background p-3',
            selection.isSelected(item.id) && 'border-brand/40 bg-brand/5',
            !item.billable && 'opacity-70',
          )}
        >
          <Checkbox
            aria-label={`Seleccionar ${item.mic}`}
            className="mt-1"
            checked={selection.isSelected(item.id)}
            onCheckedChange={() => selection.toggle(item.id)}
          />
          <Link to={`/loads/${item.id}`} className="grid flex-1 gap-1.5">
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold">{item.mic}</span>
              <OutcomeBadge outcome={item.outcome} />
            </span>
            <span className="text-sm">{item.carrier.name}</span>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              {item.origin.city} <ArrowRight className="size-3.5" /> {item.destination.city} ·{' '}
              {formatDate(item.closedAt)}
            </span>
            {item.note && <span className="text-sm text-muted-foreground">{item.note}</span>}
          </Link>
        </li>
      ))}
    </ul>
  )
}