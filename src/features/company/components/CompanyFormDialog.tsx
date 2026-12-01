import { useState } from 'react'
import type { FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FormField } from '@/shared/components/FormField'
import { COMPANY_TYPE_OPTIONS, EMPTY_COMPANY } from '../constants'
import type { Company, CompanyErrors, CompanyInput } from '../types'
import { validateCompany } from '../utils/validateCompany'

type CompanyFormDialogProps = {
  open: boolean
  company: Company | null // null = empresa nueva
  onOpenChange: (open: boolean) => void
  onSubmit: (values: CompanyInput) => Promise<void>
}

function toInput(company: Company | null): CompanyInput {
  if (!company) return EMPTY_COMPANY
  const { name, cuit, type, city, province, country } = company
  return { name, cuit, type, city, province, country }
}

export function CompanyFormDialog({ open, company, onOpenChange, onSubmit }: CompanyFormDialogProps) {
  const [values, setValues] = useState<CompanyInput>(() => toInput(company))
  const [errors, setErrors] = useState<CompanyErrors>({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')
  const isNew = company === null

  function setField<K extends keyof CompanyInput>(field: K, value: CompanyInput[K]) {
    setValues((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const newErrors = validateCompany(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSaving(true)
    setServerError('')
    try {
      await onSubmit(values)
      onOpenChange(false)
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'No se pudo guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit} noValidate className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{isNew ? 'Nueva empresa' : 'Editar empresa'}</DialogTitle>
            <DialogDescription>
              {isNew ? 'Se crea activa.' : 'Los cambios se ven en todas las pantallas.'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="name" label="Razón social" required error={errors.name} className="sm:col-span-2">
              <Input
                id="name"
                value={values.name}
                onChange={(e) => setField('name', e.target.value)}
                aria-invalid={!!errors.name}
              />
            </FormField>

            <FormField id="cuit" label="CUIT" required error={errors.cuit} hint="11 números, con o sin guiones">
              <Input
                id="cuit"
                inputMode="numeric"
                value={values.cuit}
                onChange={(e) => setField('cuit', e.target.value)}
                aria-invalid={!!errors.cuit}
              />
            </FormField>

            <FormField id="type" label="Tipo de empresa" required>
              <Select
                items={COMPANY_TYPE_OPTIONS}
                value={values.type}
                onValueChange={(value) => {
                  if (value) setField('type', value)
                }}
              >
                <SelectTrigger id="type" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COMPANY_TYPE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField id="city" label="Ciudad" required error={errors.city}>
              <Input
                id="city"
                value={values.city}
                onChange={(e) => setField('city', e.target.value)}
                aria-invalid={!!errors.city}
              />
            </FormField>

            <FormField id="province" label="Provincia" required error={errors.province} hint="En Chile, la región">
              <Input
                id="province"
                value={values.province}
                onChange={(e) => setField('province', e.target.value)}
                aria-invalid={!!errors.province}
              />
            </FormField>

            <FormField id="country" label="País" required error={errors.country} className="sm:col-span-2">
              <Input
                id="country"
                value={values.country}
                onChange={(e) => setField('country', e.target.value)}
                aria-invalid={!!errors.country}
              />
            </FormField>
          </div>

          {serverError && <p className="text-sm text-red-600">{serverError}</p>}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>Cancelar</DialogClose>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              {isNew ? 'Crear empresa' : 'Guardar cambios'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}