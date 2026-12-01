import { Link } from 'react-router'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import type { Selection } from '@/shared/hooks/useSelection'
import type { Company } from '../types'
import { formatCuit } from '../utils/formatCuit'
import { CompanyActions } from './CompanyActions'
import type { CompanyActionHandlers } from './CompanyActions'
import { CompanyTypeBadge } from './CompanyTypeBadge'

type CompaniesCardsProps = CompanyActionHandlers & {
  companies: Company[]
  selection?: Selection
}

// La misma lista que la tabla, en tarjetas para el celular.
export function CompaniesCards({ companies, selection, ...actions }: CompaniesCardsProps) {
  return (
    <ul className="grid gap-3 md:hidden">
      {companies.map((company) => (
        <li
          key={company.id}
          className={cn(
            'grid gap-3 rounded-xl border bg-card p-4',
            selection?.isSelected(company.id) && 'border-brand/40 bg-brand/5',
          )}
        >
          <div className="flex items-start gap-3">
            {selection && (
              <Checkbox
                aria-label={`Seleccionar ${company.name}`}
                className="mt-1"
                checked={selection.isSelected(company.id)}
                onCheckedChange={() => selection.toggle(company.id)}
              />
            )}
            <div className="flex-1">
              <Link to={`/empresas/${company.id}`} className="font-medium hover:text-brand hover:underline">
                {company.name}
              </Link>
              <p className="text-sm text-muted-foreground">
                {company.city}, {company.province}, {company.country}
              </p>
            </div>
            <CompanyTypeBadge type={company.type} />
          </div>
          <p className="font-mono text-sm text-muted-foreground">CUIT {formatCuit(company.cuit)}</p>
          <CompanyActions company={company} {...actions} />
        </li>
      ))}
    </ul>
  )
}