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
  company: Company | null // null = cerrado
  onOpenChange: (open: boolean) => void
  onConfirm: (company: Company) => Promise<void>
}

export function DeleteCompanyDialog({ company, onOpenChange, onConfirm }: DeleteCompanyDialogProps) {
  const [saving, setSaving] = useState(false)

  async function handleConfirm() {
    if (!company) return
    setSaving(true)
    try {
      await onConfirm(company)
      onOpenChange(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <AlertDialog open={company !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Borrar {company?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Deja de aparecer en las listas y nadie más la va a ver. Si te equivocaste, la podés recuperar
            desde "Borradas".
          </AlertDialogDescription>
        </AlertDialogHeader>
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