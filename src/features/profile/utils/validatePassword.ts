export type PasswordValues = {
  current: string
  next: string
  confirm: string
}

export type PasswordErrors = Partial<Record<keyof PasswordValues, string>>

export function validatePassword({ current, next, confirm }: PasswordValues): PasswordErrors {
  const errors: PasswordErrors = {}
  if (current === '') errors.current = 'Ingresá tu contraseña actual'
  if (next.length < 8) errors.next = 'Mínimo 8 caracteres'
  else if (!/\d/.test(next)) errors.next = 'Tiene que tener al menos un número'
  if (confirm !== next) errors.confirm = 'Las contraseñas no coinciden'
  return errors
}