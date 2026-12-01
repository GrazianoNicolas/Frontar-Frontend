import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Card, CardContent } from '@/components/ui/card'
import type { Party } from '../types'

type PartyCardProps = {
  role: string // "Transportista", "Remitente", "Destinatario"
  hint: string // qué hace en el viaje
  icon: LucideIcon
  party: Party
}

// Una de las empresas del viaje. Si también está en Empresas, el nombre te lleva a su ficha.
export function PartyCard({ role, hint, icon: Icon, party }: PartyCardProps) {
  return (
    <Card>
      <CardContent className="grid gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand text-white">
            <Icon className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold">{role}</p>
            <p className="text-xs text-muted-foreground">{hint}</p>
          </div>
        </div>
        <div>
          {party.companyId ? (
            <Link to={`/empresas/${party.companyId}`} className="font-medium hover:text-brand hover:underline">
              {party.name}
            </Link>
          ) : (
            <p className="font-medium">{party.name}</p>
          )}
          <p className="font-mono text-sm text-muted-foreground">{party.taxId}</p>
        </div>
        <p className="text-sm text-muted-foreground">
          {party.address}
          <br />
          {party.city}, {party.country}
        </p>
      </CardContent>
    </Card>
  )
}