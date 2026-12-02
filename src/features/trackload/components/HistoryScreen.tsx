import { useState } from 'react'
import { ArrowLeft, FileSpreadsheet } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ListPagination } from '@/shared/components/ListPagination'
import { useIsDesktop } from '@/shared/hooks/useIsDesktop'
import { useLoadHistory } from '../hooks/useLoadHistory'
import type { DateRange } from '../types'
import { monthRange } from '../utils/dateRange'
import { exportHistory } from '../utils/exportHistory'
import {
  filterHistory,
  getCarrierOptions,
  summarizeHistory,
  type HistoryFilters as Filters,
} from '../utils/filterHistory'
import { HistoryCards } from './HistoryCards'
import { HistoryFilters } from './HistoryFilters'
import { HistoryTable } from './HistoryTable'

const PAGE_SIZE = 15
const NO_FILTERS: Filters = { outcome: 'all', carrier: 'all' }

// El Historial: todos los viajes que terminaron, filtrados por fecha de cierre, y el Excel para cobrar.
export function HistoryScreen() {
  const isDesktop = useIsDesktop()
  // Arranca en el mes pasado: es el que se cobra a principio de mes.
  const [range, setRange] = useState<DateRange>(() => monthRange(new Date(), -1))
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [page, setPage] = useState(1)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState<string>()

  const { items, loading, error } = useLoadHistory(range)

  // Todo esto se calcula en cada render a partir de lo que llegó: nada se guarda en el estado.
  const filtered = filterHistory(items, filters)
  const summary = summarizeHistory(filtered)
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function changeRange(next: DateRange) {
    setRange(next)
    setFilters(NO_FILTERS) // los transportistas del desplegable cambian con las fechas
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
      await exportHistory(filtered, range) // lo filtrado, no sólo la página que se ve
    } catch {
      setExportError('No se pudo armar el Excel.')
    } finally {
      setExporting(false)
    }
  }

  let content
  if (error) content = <p className="text-red-600">{error}</p>
  else if (loading) content = <Skeleton className="h-80" />
  else if (filtered.length === 0)
    content = <p className="text-muted-foreground">No hay viajes cerrados con esos filtros.</p>
  else content = isDesktop ? <HistoryTable items={pageItems} /> : <HistoryCards items={pageItems} />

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
              Todos los viajes que terminaron: entregados, anulados y finalizados por otro motivo.
            </p>
          </div>
          <Button disabled={loading || filtered.length === 0 || exporting} onClick={handleExport}>
            <FileSpreadsheet />
            {exporting ? 'Armando…' : 'Exportar a Excel'}
          </Button>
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
        <p className="text-sm text-muted-foreground">
          <b className="text-foreground">
            {summary.total} {summary.total === 1 ? 'viaje' : 'viajes'}
          </b>{' '}
          · {summary.billable} facturables ({summary.waybills} CRT) · {summary.delivered} entregados ·{' '}
          {summary.incident} con incidente · {summary.other} por otro motivo · {summary.voided} anulados
        </p>
      )}

      {content}

      {filtered.length > PAGE_SIZE && <ListPagination page={page} totalPages={totalPages} onChange={setPage} />}
    </div>
  )
}