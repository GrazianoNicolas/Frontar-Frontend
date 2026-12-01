import { Link } from 'react-router'
import type { Company } from '../types'
import { formatCuit } from '../utils/formatCuit'
import { CompanyActions } from './CompanyActions'
import type { CompanyActionHandlers } from './CompanyActions'
import { CompanyTypeBadge } from './CompanyTypeBadge'

type CompaniesCardsProps = CompanyActionHandlers & {
  companies: Company[]
}

// La misma lista que la tabla, en tarjetas para el celular.
export function CompaniesCards({ companies, ...actions }: CompaniesCardsProps) {
  return (
    <ul className="grid gap-3 md:hidden">
      {companies.map((company) => (
        <li key={company.id} className="grid gap-3 rounded-xl border bg-card p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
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