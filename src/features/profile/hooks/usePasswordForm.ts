import { useState } from 'react'
import type { FormEvent } from 'react'
import { changePassword } from '../api/profileService'
import { validatePassword } from '../utils/validatePassword'
import type { PasswordErrors, PasswordValues } from '../utils/validatePassword'

const EMPTY: PasswordValues = { current: '', next: '', confirm: '' }

export function usePasswordForm() {
  const [values, setValues] = useState<PasswordValues>(EMPTY)
  const [errors, setErrors] = useState<PasswordErrors>({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')
  const [done, setDone] = useState(false)

  // Deja todo como al principio (se usa al cerrar la ventana).
  function reset() {
    setValues(EMPTY)
    setErrors({})
    setServerError('')
    setDone(false)
  }

  function setField(field: keyof PasswordValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const newErrors = validatePassword(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSaving(true)
    setServerError('')
    try {
      await changePassword(values.current, values.next)
      setDone(true)
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'No se pudo cambiar')
    } finally {
      setSaving(false)
    }
  }

  return { values, errors, saving, serverError, done, setField, handleSubmit, reset }
}