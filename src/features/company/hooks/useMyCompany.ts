import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth'
import { getMyCompany } from '../api/companyService'
import type { Company } from '../types'

type Result = {
  userId?: string // de quién es esta respuesta
  company?: Company | null
  error?: string
}

export function useMyCompany() {
  const { user } = useAuth()
  const [result, setResult] = useState<Result>({})

  useEffect(() => {
    if (!user) return
    let active = true

    getMyCompany(user)
      .then((company) => {
        if (active) setResult({ userId: user.id, company })
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'No se pudo traer la empresa'
        if (active) setResult({ userId: user.id, error: message })
      })

    return () => {
      active = false
    }
  }, [user])

  const ready = result.userId === user?.id // la respuesta es del usuario de ahora

  return {
    company: ready ? (result.company ?? null) : null,
    loading: user !== null && !ready,
    error: ready ? result.error : undefined,
  }
}