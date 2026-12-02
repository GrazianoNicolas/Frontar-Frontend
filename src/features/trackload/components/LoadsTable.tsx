import { ArrowRight, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Selection } from '@/shared/hooks/useSelection'
import type { Load } from '../types'
import { NextStepButton } from './NextStepButton'
import { NextStepText } from './NextStepText'
import { StatusBadge } from './StatusBadge'

type LoadsTableProps = {
  loads: Load[]
  selection?: Selection // si no viene, no hay checks
  onAdvance?: (id: string) => Promise<void> // si viene, cada fila tiene el próximo paso y "Siguiente"
}

export function LoadsTable({ loads, selection, onAdvance }: LoadsTableProps) {
  const ids = loads.map((load) => load.id)
  const checkedCount = selection ? ids.filter(selection.isSelected).length : 0
  const allChecked = checkedCount > 0 && checkedCount === ids.length

  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            {selection && (
              <TableHead className="w-10 pl-4">
                <Checkbox
                  aria-label="Seleccionar todas las de esta página"
                  checked={allChecked}
                  indeterminate={checkedCount > 0 && !allChecked}
                  onCheckedChange={(checked) => selection.setMany(ids, checked)}
                />
              </TableHead>
            )}
            <TableHead>MIC / Empresa</TableHead>
            <TableHead>Recorrido</TableHead>
            <TableHead>Ubicación</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Cartas de porte</TableHead>
            {onAdvance && <TableHead>Próximo paso</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loads.map((load) => (
            <TableRow key={load.id} data-state={selection?.isSelected(load.id) ? 'selected' : undefined}>
              {selection && (
                <TableCell className="pl-4">
                  <Checkbox
                    aria-label={`Seleccionar ${load.mic}`}
                    checked={selection.isSelected(load.id)}
                    onCheckedChange={() => selection.toggle(load.id)}
                  />
                </TableCell>
              )}
              <TableCell>
                <Link to={`/loads/${load.id}`} className="font-bold hover:underline">
                  {load.mic}
                </Link>
                <p className="text-xs text-muted-foreground">{load.company}</p>
              </TableCell>
              <TableCell>
                <span className="flex items-center gap-2">
                  {load.origin.city}
                  <ArrowRight className="size-3.5 text-muted-foreground" />
                  {load.destination.city}
                </span>
              </TableCell>
              <TableCell>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="size-3.5 text-teal-600" />
                  {load.location}
                </span>
              </TableCell>
              <TableCell>
                <StatusBadge status={load.status} />
              </TableCell>
              <TableCell className="space-x-3 font-medium text-blue-700">
                {load.crts.map((crt) => (
                  <Link key={crt} to={`/loads/${load.id}/crt/${crt}`} className="hover:underline">
                    {crt}
                  </Link>
                ))}
              </TableCell>
              {onAdvance && (
                <TableCell className="pr-4">
                  <div className="flex items-center justify-between gap-3">
                    <NextStepText step={load.nextStep} />
                    {load.nextStep && <NextStepButton step={load.nextStep} onAdvance={() => onAdvance(load.id)} />}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}