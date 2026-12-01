import { useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeft, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth'
import { IconButton } from '@/shared/components/IconButton'
import { useCompany } from '../hooks/useCompany'
import { CompanyDetails } from './CompanyDetails'
import { CompanyFormDialog } from './CompanyFormDialog'
import { CompanyTypeBadge } from './CompanyTypeBadge'
import { CompanyTypeCard } from './CompanyTypeCard'
import { DeleteCompanyDialog } from './DeleteCompanyDialog'

type CompanyDetailProps = {
  companyId: string
  children?: ReactNode // lo que va debajo de los datos (las cargas), sólo si la empresa existe
}

export function CompanyDetail({ companyId, children }: CompanyDetailProps) {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const { company, loading, error, update, setActive } = useCompany(companyId)
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    await setActive(false)
    navigate('/empresas') // ya no está en la lista, así que volvemos a ella
  }

  return (
    <div className="grid gap-6">
      <Link
        to="/empresas"
        className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Empresas
      </Link>

      {loading ? (
        <div className="grid gap-4">
          <Skeleton className="h-9 w-80" />
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        </div>
      ) : error || !company ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <>
          <header className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">{company.name}</h1>
            <CompanyTypeBadge type={company.type} />

            <div className="ml-auto flex gap-1">
              {company.active ? (
                <>
                  <IconButton label="Editar" variant="outline" size="icon" onClick={() => setEditing(true)}>
                    <Pencil />
                  </IconButton>
                  {isAdmin && (
                    <IconButton
                      label="Borrar"
                      variant="outline"
                      size="icon"
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => setDeleting(true)}
                    >
                      <Trash2 />
                    </IconButton>
                  )}
                </>
              ) : (
                // Una borrada sólo la puede abrir el admin.
                <IconButton label="Reactivar" variant="outline" size="icon" onClick={() => setActive(true)}>
                  <RotateCcw />
                </IconButton>
              )}
            </div>
          </header>

          <div className="grid gap-4 lg:grid-cols-2">
            <CompanyTypeCard type={company.type} />
            <CompanyDetails company={company} />
          </div>

          {children}

          {/* Las mismas ventanas que en la lista. `editing` en la key: formulario nuevo cada vez que se abre. */}
          <CompanyFormDialog
            key={String(editing)}
            open={editing}
            company={company}
            onOpenChange={setEditing}
            onSubmit={update}
          />
          <DeleteCompanyDialog
            companies={deleting ? [company] : []}
            onOpenChange={(open) => {
              if (!open) setDeleting(false)
            }}
            onConfirm={handleDelete}
          />
        </>
      )}
    </div>
  )
}