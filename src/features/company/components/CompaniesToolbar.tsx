import { FilterX, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { IconButton } from '@/shared/components/IconButton'
import { EMPTY_FILTERS, TYPE_FILTER_OPTIONS } from '../constants'
import { ALL } from '../types'
import type { Company, CompanyFilters, CompanyStatus } from '../types'
import { getLocationOptions, hasActiveFilters } from '../utils/filterCompanies'
import { FilterSelect } from '../../../shared/components/FilterSelect'

type CompaniesToolbarProps = {
  companies: Company[] // de acá salen los países, provincias y ciudades
  filters: CompanyFilters
  counts: Record<CompanyStatus, number>
  showStatusTabs: boolean // sólo el admin ve las borradas
  onChange: (filters: CompanyFilters) => void
}

const STATUS_TABS: { value: CompanyStatus; label: string }[] = [
  { value: 'active', label: 'Activas' },
  { value: 'inactive', label: 'Borradas' },
]

// ['Mendoza'] -> [{ value: 'all', label: 'Todas las provincias' }, { value: 'Mendoza', label: 'Mendoza' }]
function withAll(values: string[], allLabel: string) {
  return [{ value: ALL, label: allLabel }, ...values.map((v) => ({ value: v, label: v }))]
}

export function CompaniesToolbar({ companies, filters, counts, showStatusTabs, onChange }: CompaniesToolbarProps) {
  const { countries, provinces, cities } = getLocationOptions(companies, filters)

  return (
    <div className="grid gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {showStatusTabs && (
          <div className="inline-flex w-fit rounded-lg bg-muted p-1" role="tablist" aria-label="Estado">
            {STATUS_TABS.map((tab) => {
              const selected = filters.status === tab.value
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  // Al cambiar de pestaña se limpia la ubicación: puede no existir en la otra lista.
                  onClick={() => onChange({ ...filters, status: tab.value, country: ALL, province: ALL, city: ALL })}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors',
                    selected && 'bg-background text-foreground shadow-sm',
                  )}
                >
                  {tab.label}
                  <span className="rounded-full bg-muted-foreground/15 px-1.5 text-xs">{counts[tab.value]}</span>
                </button>
              )
            })}
          </div>
        )}

        <div className="relative sm:ml-auto sm:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Buscar por nombre, CUIT o ciudad"
            aria-label="Buscar empresas"
            className="bg-background pl-8"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:flex lg:items-center">
        <FilterSelect
          label="Tipo de empresa"
          value={filters.type}
          options={TYPE_FILTER_OPTIONS}
          onChange={(type) => onChange({ ...filters, type })}
          className="lg:w-48"
        />
        {/* Si cambia el país, la provincia y la ciudad vuelven a "Todas". */}
        <FilterSelect
          label="País"
          value={filters.country}
          options={withAll(countries, 'Todos los países')}
          onChange={(country) => onChange({ ...filters, country, province: ALL, city: ALL })}
          className="lg:w-44"
        />
        <FilterSelect
          label="Provincia"
          value={filters.province}
          options={withAll(provinces, 'Todas las provincias')}
          onChange={(province) => onChange({ ...filters, province, city: ALL })}
          className="lg:w-48"
        />
        <FilterSelect
          label="Ciudad"
          value={filters.city}
          options={withAll(cities, 'Todas las ciudades')}
          onChange={(city) => onChange({ ...filters, city })}
          className="lg:w-48"
        />

        {hasActiveFilters(filters) && (
          <IconButton
            label="Limpiar filtros"
            variant="outline"
            size="icon"
            onClick={() => onChange({ ...EMPTY_FILTERS, status: filters.status })}
          >
            <FilterX />
          </IconButton>
        )}
      </div>
    </div>
  )
}