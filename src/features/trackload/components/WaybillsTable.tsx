import { Link } from 'react-router'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Selection } from '@/shared/hooks/useSelection'
import type { Waybill } from '../types'
import { formatNumber, formatUsd } from '../utils/format'
import { DelayBadge } from './DelayBadge'
import { StatusBadge } from './StatusBadge'

type WaybillsTableProps = {
  loadId: string
  waybills: Waybill[]
  selection: Selection
}

// Las cartas de porte (CRT) de un MIC, con un check en cada una para cambiarles el estado.
export function WaybillsTable({ loadId, waybills, selection }: WaybillsTableProps) {
  const numbers = waybills.map((waybill) => waybill.number)
  const checkedCount = numbers.filter(selection.isSelected).length
  const allChecked = checkedCount > 0 && checkedCount === numbers.length

  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-10 pl-4">
              <Checkbox
                aria-label="Seleccionar todas las CRT"
                checked={allChecked}
                indeterminate={checkedCount > 0 && !allChecked}
                onCheckedChange={(checked) => selection.setMany(numbers, checked)}
              />
            </TableHead>
            <TableHead>CRT</TableHead>
            <TableHead>Mercadería</TableHead>
            <TableHead className="text-right">Bultos</TableHead>
            <TableHead className="text-right">Peso</TableHead>
            <TableHead className="text-right">Valor</TableHead>
            <TableHead className="pr-4">Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {waybills.map((waybill) => (
            <TableRow key={waybill.number} data-state={selection.isSelected(waybill.number) ? 'selected' : undefined}>
              <TableCell className="pl-4">
                <Checkbox
                  aria-label={`Seleccionar ${waybill.number}`}
                  checked={selection.isSelected(waybill.number)}
                  onCheckedChange={() => selection.toggle(waybill.number)}
                />
              </TableCell>
              <TableCell>
                <Link to={`/loads/${loadId}/crt/${waybill.number}`} className="font-medium text-blue-700 hover:underline">
                  {waybill.number}
                </Link>
              </TableCell>
              <TableCell>{waybill.goods}</TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(waybill.packages)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(waybill.weightKg)} kg</TableCell>
              <TableCell className="text-right tabular-nums">{formatUsd(waybill.valueUsd)}</TableCell>
              <TableCell className="pr-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={waybill.status} />
                  {waybill.delay && <DelayBadge delay={waybill.delay} />}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}