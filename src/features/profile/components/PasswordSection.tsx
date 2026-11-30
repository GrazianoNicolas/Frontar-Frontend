import { ChangePasswordDialog } from './ChangePasswordDialog'

export function PasswordSection() {
  return (
    <section className="grid gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid gap-1">
          <h2 className="font-semibold text-brand">Contraseña</h2>
          <p className="text-sm text-muted-foreground">
            El cambio se hace en una ventana aparte y te pide tu contraseña actual.
          </p>
        </div>
        <ChangePasswordDialog />
      </div>
      <p className="text-xs text-muted-foreground">
        Perfil de demostración: los datos se guardan sólo en este navegador.
      </p>
    </section>
  )
}