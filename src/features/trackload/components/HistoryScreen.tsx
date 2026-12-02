import { useState } from 'react'
import { ArrowLeft, FileSpreadsheet } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ListPagination } from '@/shared/components/ListPagination'
import { useSelection } from '@/shared/hooks/useSelection'
import { useIsDesktop } from '@/shared/hooks/useIsDesktop'
import { useExportColumns } from '../hooks/useExportColumns'
import { useLoadHistory } from '../hooks/useLoadHistory'
import type { DateRange } from '../types'
import { monthRange } from '../utils/dateRange'
import { exportHistory } from '../utils/exportHistory'
import {
  ALL_OUTCOMES,
  countByOutcome,
  filterHistory,
  getCarrierOptions,
  summarizeHistory,
  type HistoryFilters as Filters,
} from '../utils/filterHistory'
import { ExportColumnsPicker } from './ExportColumnsPicker'
import { HistoryCards } from './HistoryCards'
import { HistoryFilters } from './HistoryFilters'
import { HistoryTable } from './HistoryTable'
import { OutcomeFilter } from './OutcomeFilter'

const PAGE_SIZE = 15
const NO_FILTERS: Filters = { outcomes: ALL_OUTCOMES, carrier: 'all' }

// El Historial: todos los viajes que terminaron, filtrados por fecha de cierre, y el Excel para cobrar.
export function HistoryScreen() {
  const isDesktop = useIsDesktop()
  // Arranca en el mes pasado: es el que se cobra a principio de mes.
  const [range, setRange] = useState<DateRange>(() => monthRange(new Date(), -1))
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [page, setPage] = useState(1)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState<string>()
  const selection = useSelection()
  const [columns, setColumns] = useExportColumns()

  const { items, loading, error } = useLoadHistory(range)

  // Todo esto se calcula en cada render a partir de lo que llegó: nada se guarda en el estado.
  const filtered = filterHistory(items, filters)
  const summary = summarizeHistory(filtered)
  // Los números de los checkboxes: todo lo del transportista elegido, sin mirar qué está tildado.
  const counts = countByOutcome(filterHistory(items, { ...filters, outcomes: ALL_OUTCOMES }))
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  // Si tildaste viajes, se exportan sólo esos (de los que se ven con los filtros). Si no, todo lo filtrado.
  const selectedItems = filtered.filter((item) => selection.isSelected(item.id))
  const toExport = selectedItems.length > 0 ? selectedItems : filtered

  function changeRange(next: DateRange) {
    setRange(next)
    setFilters(NO_FILTERS) // los transportistas del desplegable cambian con las fechas
    selection.clear() // otro período, otros viajes
    setPage(1)
  }

  function changeFilters(next: Filters) {
    setFilters(next)
    setPage(1)
  }

  async function handleExport() {
    setExporting(true)
    setExportError(undefined)
    try {
      await exportHistory(toExport, range, filters.outcomes, columns)
    } catch {
      setExportError('No se pudo armar el Excel.')
    } finally {
      setExporting(false)
    }
  }

  function exportLabel() {
    if (exporting) return 'Armando…'
    if (selectedItems.length > 0) return `Exportar ${selectedItems.length} a Excel`
    return 'Exportar a Excel'
  }

  let content
  if (error) content = <p className="text-red-600">{error}</p>
  else if (loading) content = <Skeleton className="h-80" />
  else if (filtered.length === 0)
    content = (
      <p className="text-muted-foreground">
        {filters.outcomes.length === 0 ? 'Tildá al menos un resultado.' : 'No hay viajes cerrados con esos filtros.'}
      </p>
    )
  else
    content = isDesktop ? (
      <HistoryTable items={pageItems} selection={selection} />
    ) : (
      <HistoryCards items={pageItems} selection={selection} />
    )

  return (
    <div className="grid gap-5">
      <header className="grid gap-3">
        <Link to="/loads" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" />
          Mis cargas
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Historial</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Todos los viajes que terminaron: entregados, eliminados, con incidente o por otro motivo.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ExportColumnsPicker value={columns} onChange={setColumns} />
            <Button disabled={loading || filtered.length === 0 || exporting} onClick={handleExport}>
              <FileSpreadsheet />
              {exportLabel()}
            </Button>
          </div>
        </div>
        {exportError && <p className="text-sm text-red-600">{exportError}</p>}
      </header>

      <HistoryFilters
        range={range}
        onRangeChange={changeRange}
        filters={filters}
        onFiltersChange={changeFilters}
        carrierOptions={getCarrierOptions(items)}
      />

      {!loading && !error && (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <OutcomeFilter
            value={filters.outcomes}
            counts={counts}
            onChange={(outcomes) => changeFilters({ ...filters, outcomes })}
          />
          <p className="text-sm text-muted-foreground">
            <b className="text-foreground">
              {summary.total} {summary.total === 1 ? 'viaje' : 'viajes'}
            </b>{' '}
            · {summary.billable} facturables ({summary.waybills} CRT)
            {selectedItems.length > 0 && (
              <>
                {' · '}
                <b className="text-foreground">
                  {selectedItems.length} {selectedItems.length === 1 ? 'tildado' : 'tildados'}
                </b>{' '}
                (se exportan sólo esos){' '}
                <Button variant="link" size="sm" className="h-auto p-0" onClick={selection.clear}>
                  Quitar selección
                </Button>
              </>
            )}
          </p>
        </div>
      )}

      {content}

      {filtered.length > PAGE_SIZE && <ListPagination page={page} totalPages={totalPages} onChange={setPage} />}
    </div>
  )
}