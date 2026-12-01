import { Eye, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { IconButton } from '@/shared/components/IconButton'
import type { Company } from '../types'

export type CompanyActionHandlers = {
  canDelete: boolean // sólo el admin
  onEdit: (company: Company) => void
  onDelete: (company: Company) => void
  onReactivate: (company: Company) => void
}

type CompanyActionsProps = CompanyActionHandlers & {
  company: Company
}

export function CompanyActions({ company, canDelete, onEdit, onDelete, onReactivate }: CompanyActionsProps) {
  // Una empresa borrada sólo le llega al admin, así que acá ya sabemos que es él.
  if (!company.active) {
    return (
      <IconButton label="Reactivar" variant="outline" onClick={() => onReactivate(company)}>
        <RotateCcw />
      </IconButton>
    )
  }

  return (
    <div className="flex gap-1">
      <IconButton label="Ver empresa" to={`/empresas/${company.id}`}>
        <Eye />
      </IconButton>
      <IconButton label="Editar" onClick={() => onEdit(company)}>
        <Pencil />
      </IconButton>
      {canDelete && (
        <IconButton
          label="Borrar"
          className="text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => onDelete(company)}
        >
          <Trash2 />
        </IconButton>
      )}
    </div>
  )
}