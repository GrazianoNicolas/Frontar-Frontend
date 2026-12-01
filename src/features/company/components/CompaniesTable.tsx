import { Link } from 'react-router'
import { Checkbox } from '@/components/ui/checkbox'
import type { Selection } from '@/shared/hooks/useSelection'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Company } from '../types'
import { formatCuit } from '../utils/formatCuit'
import { CompanyActions } from './CompanyActions'
import type { CompanyActionHandlers } from './CompanyActions'
import { CompanyTypeBadge } from './CompanyTypeBadge'

type CompaniesTableProps = CompanyActionHandlers & {
  companies: Company[]
  selection?: Selection // si no viene, no hay checks (por ejemplo, para quien no es admin)
}

export function CompaniesTable({ companies, selection, ...actions }: CompaniesTableProps) {
  const ids = companies.map((company) => company.id)
  const checkedCount = selection ? ids.filter(selection.isSelected).length : 0
  const allChecked = checkedCount > 0 && checkedCount === ids.length

  return (
    <div className="hidden overflow-hidden rounded-xl border bg-card md:block">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            {selection && (
              <TableHead className="w-10 pl-4">
                <Checkbox
                  aria-label="Seleccionar todas las de esta página"
                  checked={allChecked}
                  indeterminate={checkedCount > 0 && !allChecked}
                  onCheckedChange={(checked) => selection.setMany(ids, checked)}
                />
              </TableHead>
            )}
            <TableHead className={selection ? undefined : 'pl-4'}>Empresa</TableHead>
            <TableHead>CUIT</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead className="pr-4 text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.map((company) => (
            <TableRow key={company.id} data-state={selection?.isSelected(company.id) ? 'selected' : undefined}>
              {selection && (
                <TableCell className="pl-4">
                  <Checkbox
                    aria-label={`Seleccionar ${company.name}`}
                    checked={selection.isSelected(company.id)}
                    onCheckedChange={() => selection.toggle(company.id)}
                  />
                </TableCell>
              )}
              <TableCell className={selection ? undefined : 'pl-4'}>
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