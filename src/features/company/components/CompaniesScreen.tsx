import { useState } from 'react'
import { Building2, Plus } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth'
import { IconButton } from '@/shared/components/IconButton'
import { ListPagination } from '@/shared/components/ListPagination'
import { useSelection } from '@/shared/hooks/useSelection'
import { COMPANIES_PAGE_SIZE, EMPTY_FILTERS } from '../constants'
import { useCompanies } from '../hooks/useCompanies'
import type { Company, CompanyFilters } from '../types'
import { countByStatus, filterCompanies } from '../utils/filterCompanies'
import { CompaniesCards } from './CompaniesCards'
import { CompaniesTable } from './CompaniesTable'
import { CompaniesToolbar } from './CompaniesToolbar'
import { CompanyFormDialog } from './CompanyFormDialog'
import { DeleteCompanyDialog } from './DeleteCompanyDialog'
import { SelectionBar } from './SelectionBar'

type FormState = { open: false } | { open: true; company: Company | null }

export function CompaniesScreen() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const { companies, loading, error, create, update, setActive, setManyActive } = useCompanies()
  const [filters, setFilters] = useState<CompanyFilters>(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const [form, setForm] = useState<FormState>({ open: false })
  const [toDelete, setToDelete] = useState<Company[]>([]) // [] = diálogo cerrado
  const [formKey, setFormKey] = useState(0)
  const selection = useSelection()

  const filtered = filterCompanies(companies, filters)
  const counts = countByStatus(companies)

  // Paginamos lo filtrado. Si borraste la última de una página, `current` no se pasa del total.
  const totalPages = Math.max(1, Math.ceil(filtered.length / COMPANIES_PAGE_SIZE))
  const current = Math.min(page, totalPages)
  const start = (current - 1) * COMPANIES_PAGE_SIZE
  const visible = filtered.slice(start, start + COMPANIES_PAGE_SIZE)

  // Sólo se tilda lo que estás viendo. Por eso, al cambiar de filtro o de página, la selección se limpia:
  // así nunca borrás algo que no tenés en pantalla.
  const selectedCompanies = visible.filter((company) => selection.isSelected(company.id))

  // Cada vez que cambia un filtro, volvemos a la página 1.
  function changeFilters(next: CompanyFilters) {
    setFilters(next)
    setPage(1)
    selection.clear()
  }

  function changePage(next: number) {
    setPage(next)
    selection.clear()
  }

  async function handleBulkAction() {
    if (filters.status === 'inactive') {
      await setManyActive(selectedCompanies.map((company) => company.id), true)
      selection.clear()
    } else {
      setToDelete(selectedCompanies) // primero pregunta
    }
  }

  async function confirmDelete() {
    await setManyActive(toDelete.map((company) => company.id), false)
    selection.clear()
  }

  function openForm(company: Company | null) {
    setFormKey((k) => k + 1) // formulario nuevo cada vez que se abre
    setForm({ open: true, company })
  }

  const actions = {
    canDelete: isAdmin,
    onEdit: (company: Company) => openForm(company),
    onDelete: (company: Company) => setToDelete([company]),
    onReactivate: (company: Company) => setActive(company.id, true),
  }

  return (
    <div className="grid gap-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Empresas</h1>
          <p className="mt-1 text-sm text-muted-foreground">Transportistas y dadores de carga con los que trabajás.</p>
        </div>
        <IconButton label="Nueva empresa" variant="default" size="icon-lg" onClick={() => openForm(null)}>
          <Plus />
        </IconButton>
      </header>

      <CompaniesToolbar companies={companies} filters={filters} counts={counts} showStatusTabs={isAdmin} onChange={changeFilters} />

      {loading ? (
        <div className="grid gap-2">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : visible.length === 0 ? (
        <div className="grid justify-items-center gap-2 rounded-xl border border-dashed bg-card py-16 text-center">
          <Building2 className="size-10 text-muted-foreground" aria-hidden />
          <p className="font-medium">
            {filters.status === 'inactive' ? 'No hay empresas borradas.' : 'No hay empresas que coincidan.'}
          </p>
        </div>
      ) : (
        <>
          {selectedCompanies.length > 0 && (
            <SelectionBar
              count={selectedCompanies.length}
              mode={filters.status === 'inactive' ? 'reactivate' : 'delete'}
              onAction={handleBulkAction}
              onClear={selection.clear}
            />
          )}
          {/* Los checks son sólo para el admin: es el único que puede borrar y reactivar. */}
          <CompaniesTable companies={visible} selection={isAdmin ? selection : undefined} {...actions} />
          <CompaniesCards companies={visible} selection={isAdmin ? selection : undefined} {...actions} />

          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              Mostrando {start + 1}–{start + visible.length} de {filtered.length}
            </p>
            {totalPages > 1 && <ListPagination page={current} totalPages={totalPages} onChange={changePage} />}
          </div>
        </>
      )}

      <CompanyFormDialog
        key={formKey}
        open={form.open}
        company={form.open ? form.company : null}
        onOpenChange={(open) => {
          if (!open) setForm({ open: false })
        }}
        onSubmit={(values) => (form.open && form.company ? update(form.company.id, values) : create(values))}
      />

      <DeleteCompanyDialog
        companies={toDelete}
        onOpenChange={(open) => {
          if (!open) setToDelete([])
        }}
        onConfirm={confirmDelete}
      />
    </div>
  )
}