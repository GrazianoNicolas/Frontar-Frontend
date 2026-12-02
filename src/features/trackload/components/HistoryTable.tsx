import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { HistoryItem } from '../types'
import { formatDate } from '../utils/format'
import { OutcomeBadge } from './OutcomeBadge'

// El historial en la compu: una fila por MIC. Las anuladas se ven apagadas (no se cobran).
export function HistoryTable({ items }: { items: HistoryItem[] }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-background">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>MIC</TableHead>
            <TableHead>Transportista</TableHead>
            <TableHead>Recorrido</TableHead>
            <TableHead>Cierre</TableHead>
            <TableHead>Resultado</TableHead>
            <TableHead>Motivo</TableHead>
            <TableHead className="text-right">CRT</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id} className={cn(!item.billable && 'text-muted-foreground')}>
              <TableCell>
                <Link to={`/loads/${item.id}`} className="font-semibold text-foreground hover:underline">
                  {item.mic}
                </Link>
              </TableCell>
              <TableCell>{item.carrier.name}</TableCell>
              <TableCell>
                <span className="flex items-center gap-1.5">
                  {item.origin.city}
                  <ArrowRight className="size-3.5 text-muted-foreground" />
                  {item.destination.city}
                </span>
              </TableCell>
              <TableCell className="tabular-nums">{formatDate(item.closedAt)}</TableCell>
              <TableCell>
                <OutcomeBadge outcome={item.outcome} />
              </TableCell>
              <TableCell className="max-w-64 truncate" title={item.note}>
                {item.note || '—'}
              </TableCell>
              <TableCell className="text-right tabular-nums">{item.crts.length}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}