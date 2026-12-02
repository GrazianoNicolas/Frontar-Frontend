import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { Selection } from '@/shared/hooks/useSelection'
import type { HistoryItem } from '../types'
import { formatDate } from '../utils/format'
import { OutcomeBadge } from './OutcomeBadge'

type HistoryTableProps = {
  items: HistoryItem[]
  selection: Selection
}
​
// El historial en la compu: una fila por MIC, con su check. Las eliminadas se ven apagadas (no se cobran).
export function HistoryTable({ items, selection }: HistoryTableProps) {
  // Lo mismo que en Mis cargas: el check del encabezado tilda o destilda la página que ves.
  const ids = items.map((item) => item.id)
  const checkedCount = ids.filter(selection.isSelected).length
  const allChecked = checkedCount > 0 && checkedCount === ids.length
​
  return (
    <div className="overflow-hidden rounded-xl border bg-background">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10 pl-4">
              <Checkbox
                aria-label="Seleccionar todos los de esta página"
                checked={allChecked}
                indeterminate={checkedCount > 0 && !allChecked}
                onCheckedChange={(checked) => selection.setMany(ids, checked)}
              />
            </TableHead>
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
            <TableRow
              key={item.id}
              data-state={selection.isSelected(item.id) ? 'selected' : undefined}
              className={cn(!item.billable && 'text-muted-foreground')}
            >
              <TableCell className="pl-4">
                <Checkbox
                  aria-label={`Seleccionar ${item.mic}`}
                  checked={selection.isSelected(item.id)}
                  onCheckedChange={() => selection.toggle(item.id)}
                />
              </TableCell>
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