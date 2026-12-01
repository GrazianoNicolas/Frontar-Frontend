import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import type { BoardItem } from '../types'
import { formatDateTime } from '../utils/format'
import { DelayBadge } from './DelayBadge'

type BoardCardProps = {
  item: BoardItem
}

// Una tarjeta chica del tablero. Si está atrasada, dice por qué, cuándo tenía que llegar y qué CRT.
export function BoardCard({ item }: BoardCardProps) {
  const { load, sender, delay, delayedWaybills, internalNote } = item

  return (
    <li>
      <Link
        to={`/loads/${load.id}`}
        className="grid gap-2 rounded-lg border bg-card p-3 text-sm transition-colors hover:border-blue-300"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold">{load.mic}</span>
          <span className="text-xs text-muted-foreground">{load.crts.length} CRT</span>
        </div>
        <p className="truncate text-muted-foreground">{sender}</p>
        <p className="flex items-center gap-1.5">
          {load.origin.city}
          <ArrowRight className="size-3.5 text-muted-foreground" />
          {load.destination.city}
        </p>
        {delay && (
          <div className="grid gap-1.5 border-t pt-2">
            <DelayBadge delay={delay} />
            <p className="text-xs text-muted-foreground">Tenía que llegar el {formatDateTime(delay.expectedAt)}</p>
            {internalNote && (
              <div className="rounded-md bg-background/80 px-2 py-1">
                <p className="line-clamp-2 text-xs text-muted-foreground italic">“{internalNote}”</p>
              </div>
            )}
            {delayedWaybills.length > 0 && (
              <p className="text-xs">
                <span className="text-muted-foreground">CRT: </span>
                {delayedWaybills.join(', ')}
              </p>
            )}
          </div>
        )}
      </Link>
    </li>
  )
}