import { Card, CardContent } from '@/components/ui/card'
import { COMPANY_TYPES } from '../constants'
import type { CompanyType } from '../types'

type CompanyTypeCardProps = {
  type: CompanyType
}

export function CompanyTypeCard({ type }: CompanyTypeCardProps) {
  const { label, description, icon: Icon } = COMPANY_TYPES[type]

  return (
    <Card>
      <CardContent className="flex items-start gap-4">
        <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-brand text-white">
          <Icon className="size-6" aria-hidden />
        </div>
        <div className="grid gap-1">
          <p className="text-sm text-muted-foreground">Tipo de empresa</p>
          <p className="text-xl font-semibold text-brand">{label}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  )
}