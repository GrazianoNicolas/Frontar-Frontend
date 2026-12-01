import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { Company } from '../types'

type DeleteCompanyDialogProps = {
  companies: Company[] // una, varias, o ninguna (= cerrado)
  onOpenChange: (open: boolean) => void
  onConfirm: () => Promise<void>
}

// Sirve para borrar una sola empresa o varias tildadas: sólo cambia el texto.
export function DeleteCompanyDialog({ companies, onOpenChange, onConfirm }: DeleteCompanyDialogProps) {
  const [saving, setSaving] = useState(false)
  const single = companies.length === 1

  async function handleConfirm() {
    setSaving(true)
    try {
      await onConfirm()
      onOpenChange(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <AlertDialog open={companies.length > 0} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {single ? `¿Borrar ${companies[0].name}?` : `¿Borrar ${companies.length} empresas?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {single ? 'Deja' : 'Dejan'} de aparecer en las listas y nadie más {single ? 'la' : 'las'} va a ver. Si te
            equivocaste, {single ? 'la' : 'las'} podés recuperar desde "Borradas".
          </AlertDialogDescription>
        </AlertDialogHeader>
        {!single && companies.length > 0 && (
          <ul className="max-h-40 list-disc overflow-y-auto pl-5 text-sm">
            {companies.map((company) => (
              <li key={company.id}>{company.name}</li>
            ))}
          </ul>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={saving} onClick={handleConfirm}>
            Borrar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}