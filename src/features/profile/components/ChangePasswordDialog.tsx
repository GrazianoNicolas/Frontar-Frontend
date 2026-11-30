import { useState } from 'react'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import { FormField } from '@/shared/components/FormField'
import { PasswordInput } from '@/shared/components/PasswordInput'
import { usePasswordForm } from '../hooks/usePasswordForm'

export function ChangePasswordDialog() {
  const [open, setOpen] = useState(false)
  const form = usePasswordForm()

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    // Al cerrar, se borra todo: una contraseña no tiene que quedar en memoria.
    if (!nextOpen) form.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" />}>Cambiar contraseña</DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cambiar contraseña</DialogTitle>
          <DialogDescription>
            {form.done ? 'Listo, tu contraseña se cambió.' : 'Usá al menos 8 caracteres y un número.'}
          </DialogDescription>
        </DialogHeader>

        {form.done ? (
          <DialogFooter>
            <DialogClose render={<Button />}>Cerrar</DialogClose>
          </DialogFooter>
        ) : (
          <form onSubmit={form.handleSubmit} noValidate className="grid gap-4">
            <FormField id="current" label="Contraseña actual" error={form.errors.current}>
              <PasswordInput
                id="current"
                autoComplete="current-password"
                value={form.values.current}
                onChange={(event) => form.setField('current', event.target.value)}
                aria-invalid={!!form.errors.current}
              />
            </FormField>
            <FormField id="next" label="Nueva contraseña" error={form.errors.next}>
              <PasswordInput
                id="next"
                autoComplete="new-password"
                value={form.values.next}
                onChange={(event) => form.setField('next', event.target.value)}
                aria-invalid={!!form.errors.next}
              />
            </FormField>
            <FormField id="confirm" label="Repetí la nueva contraseña" error={form.errors.confirm}>
              <PasswordInput
                id="confirm"
                autoComplete="new-password"
                value={form.values.confirm}
                onChange={(event) => form.setField('confirm', event.target.value)}
                aria-invalid={!!form.errors.confirm}
              />
            </FormField>

            {form.serverError && <p className="text-sm text-red-600">{form.serverError}</p>}

            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" />}>Cancelar</DialogClose>
              <Button type="submit" disabled={form.saving}>
                {form.saving && <Loader2 className="animate-spin" />}
                Cambiar contraseña
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}