import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Company } from '../types'
import { formatCuit } from '../utils/formatCuit'

type CompanyDetailsProps = {
  company: Company
}

export function CompanyDetails({ company }: CompanyDetailsProps) {
  const rows = [
    { label: 'Razón social', value: company.name },
    { label: 'CUIT', value: formatCuit(company.cuit) },
    { label: 'Ubicación', value: `${company.city}, ${company.province}, ${company.country}` },
    { label: 'Estado', value: company.active ? 'Activa' : 'Inactiva' },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Datos de la empresa</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          {rows.map((row) => (
            <div key={row.label} className="grid gap-1">
              <dt className="text-sm text-muted-foreground">{row.label}</dt>
              <dd className="font-medium">{row.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}