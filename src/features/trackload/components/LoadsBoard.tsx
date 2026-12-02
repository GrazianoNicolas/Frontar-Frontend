import { AlertTriangle, Building2, CircleCheck, Route } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { DELAY_TOLERANCE_HOURS } from '../constants'
import { useLoadsBoard } from '../hooks/useLoadsBoard'
import { BoardColumn } from './BoardColumn'
​
const LIMIT = 5
​
// El tablero del Inicio: primero la columna de error (lo que hay que mirar ya), después cada estado.
export function LoadsBoard() {
  const { board, loading, error } = useLoadsBoard()
​
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-72" />
        ))}
      </div>
    )
  }
  if (error || !board) return <p className="text-red-600">{error}</p>
​
  return (
    <div className="grid gap-3">
      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
        <BoardColumn
          title="Con atraso"
          tone="danger"
          icon={<AlertTriangle className="size-4 text-red-600" />}
          items={board.delayed}
          empty="Nada atrasado. Todo en hora."
        />
        <BoardColumn
          title="En tránsito"
          icon={<Route className="size-4 text-emerald-600" />}
          items={board.byStatus.in_transit}
          empty="No hay camiones en viaje."
          limit={LIMIT}
        />
        <BoardColumn
          title="En aduana"
          icon={<Building2 className="size-4 text-amber-600" />}
          items={board.byStatus.customs}
          empty="No hay camiones en aduana."
          limit={LIMIT}
        />
        <BoardColumn
          title="Entregadas"
          icon={<CircleCheck className="size-4 text-slate-500" />}
          items={board.byStatus.delivered}
          empty="Todavía no hay entregas."
          limit={LIMIT}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Un viaje se marca atrasado {DELAY_TOLERANCE_HOURS} h después de la hora en que tenía que llegar a la aduana o a
        destino. Se actualiza solo cada 5 minutos.
      </p>
    </div>
  )
}