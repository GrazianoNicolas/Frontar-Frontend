import { Truck } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useCompanyLoads } from '../hooks/useCompanyLoads'
import type { Load } from '../types'
import { LoadCard } from './LoadCard'
import { LoadsTable } from './LoadsTable'

type CompanyLoadsProps = {
  companyId: string
}

function summarize(loads: Load[]) {
  return [
    { label: 'Cargas', value: loads.length },
    { label: 'En tránsito', value: loads.filter((l) => l.status === 'in_transit').length },
    { label: 'En aduana', value: loads.filter((l) => l.status === 'customs').length },
    { label: 'CRT', value: loads.reduce((sum, l) => sum + l.crts.length, 0) },
  ]
}

// Las cargas de una empresa: números arriba, tabla en la compu y tarjetas en el celular.
export function CompanyLoads({ companyId }: CompanyLoadsProps) {
  const { loads, loading, error } = useCompanyLoads(companyId)

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">Cargas</h2>

      {loading ? (
        <Skeleton className="h-40" />
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : loads.length === 0 ? (
        <div className="grid justify-items-center gap-2 rounded-xl border border-dashed bg-card py-12 text-center">
          <Truck className="size-8 text-muted-foreground" aria-hidden />
          <p className="font-medium">Esta empresa todavía no tiene cargas.</p>
        </div>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {summarize(loads).map((item) => (
              <div key={item.label} className="rounded-xl border bg-card px-4 py-3">
                <dt className="text-xs text-muted-foreground">{item.label}</dt>
                <dd className="text-2xl font-bold">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="hidden md:block">
            <LoadsTable loads={loads} />
          </div>
          <div className="grid gap-3 md:hidden">
            {loads.map((load) => (
              <LoadCard key={load.id} load={load} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}