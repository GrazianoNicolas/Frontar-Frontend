import { Link } from 'react-router'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Company } from '../types'
import { formatCuit } from '../utils/formatCuit'
import { CompanyActions } from './CompanyActions'
import type { CompanyActionHandlers } from './CompanyActions'
import { CompanyTypeBadge } from './CompanyTypeBadge'

type CompaniesTableProps = CompanyActionHandlers & {
  companies: Company[]
}

export function CompaniesTable({ companies, ...actions }: CompaniesTableProps) {
  return (
    <div className="hidden overflow-hidden rounded-xl border bg-card md:block">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="pl-4">Empresa</TableHead>
            <TableHead>CUIT</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead className="pr-4 text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.map((company) => (
            <TableRow key={company.id}>
              <TableCell className="pl-4">
                <Link to={`/empresas/${company.id}`} className="font-medium hover:text-brand hover:underline">
                  {company.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {company.city}, {company.province}, {company.country}
                </p>
              </TableCell>
              <TableCell className="font-mono text-sm">{formatCuit(company.cuit)}</TableCell>
              <TableCell>
                <CompanyTypeBadge type={company.type} />
              </TableCell>
              <TableCell className="pr-4">
                <div className="flex justify-end">
                  <CompanyActions company={company} {...actions} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}