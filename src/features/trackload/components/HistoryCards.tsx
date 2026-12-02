import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import type { HistoryItem } from '../types'
import { formatDate } from '../utils/format'
import { OutcomeBadge } from './OutcomeBadge'

// El historial en el celular: una tarjeta chica por MIC que se toca entera.
export function HistoryCards({ items }: { items: HistoryItem[] }) {
  return (
    <ul className="grid gap-2">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            to={`/loads/${item.id}`}
            className={cn('grid gap-1.5 rounded-xl border bg-background p-3', !item.billable && 'opacity-70')}
          >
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