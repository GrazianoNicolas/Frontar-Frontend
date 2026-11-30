import { Building2 } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useMyCompany } from '../hooks/useMyCompany'
import { CompanyDetails } from './CompanyDetails'
import { CompanyTypeBadge } from './CompanyTypeBadge'
import { CompanyTypeCard } from './CompanyTypeCard'

export function CompanyScreen() {
  const { company, loading, error } = useMyCompany()

  if (loading) {
    return (
      <div className="grid w-full max-w-3xl gap-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-28" />
        <Skeleton className="h-48" />
      </div>
    )
  }

  if (error) {
    return <p className="text-destructive">{error}</p>
  }

  if (!company) {
    return (
      <div className="mx-auto grid max-w-md justify-items-center gap-2 py-16 text-center">
        <Building2 className="size-10 text-muted-foreground" aria-hidden />
        <p className="font-medium">Tu usuario todavía no tiene una empresa asignada.</p>
        <p className="text-sm text-muted-foreground">Pedile a un administrador que te asigne una.</p>
      </div>
    )
  }

  return (
    <div className="grid w-full max-w-3xl gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-brand">{company.name}</h1>
        <CompanyTypeBadge type={company.type} />
      </header>
      <CompanyTypeCard type={company.type} />
      <CompanyDetails company={company} />
    </div>
  )
}