import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { User } from '@/features/auth'
import { getProfile, saveProfile } from '../api/profileService'
import { validateProfile } from '../utils/validateProfile'
import type { Profile, ProfileErrors } from '../types'

export type SetField = <K extends keyof Profile>(field: K, value: Profile[K]) => void

export function useProfileForm(user: User) {
  const [saved, setSaved] = useState<Profile | null>(null) // lo último que se guardó
  const [values, setValues] = useState<Profile | null>(null) // lo que hay en pantalla
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let ignore = false
    getProfile(user).then((profile) => {
      if (ignore) return
      setSaved(profile)
      setValues(profile)
    })
    return () => {
      ignore = true
    }
  }, [user])

  // Estado derivado: no se guarda, se calcula en cada render.
  const isDirty = JSON.stringify(values) !== JSON.stringify(saved)
​
  const setField: SetField = (field, value) => {
    setValues((prev) => (prev ? { ...prev, [field]: value } : prev))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    setMessage('')
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!values) return
​
    const newErrors = validateProfile(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) {
      setMessage('Revisá los campos marcados')
      return
    }
​
    setSaving(true)
    setMessage('')
    try {
      const result = await saveProfile(user.id, values)
      setSaved(result)
      setMessage('Cambios guardados')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo guardar')
    } finally {
      setSaving(false)
    }
  }
​
  return { values, errors, saving, message, isDirty, setField, handleSubmit }
}