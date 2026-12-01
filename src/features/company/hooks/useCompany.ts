import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth'
import { getCompany, setCompanyActive, updateCompany } from '../api/companyService'
import type { Company, CompanyInput } from '../types'

type Result = {
  id?: string // de qué empresa es esta respuesta
  company?: Company
  error?: string
}

// Una empresa por id, para la vista de detalle, con las acciones para editarla y borrarla.
export function useCompany(id: string) {
  const { user } = useAuth()
  const [result, setResult] = useState<Result>({})
  
  useEffect(() => {
    if (!user) return
    let active = true

    getCompany(user, id)
      .then((company) => {
        if (active) setResult({ id, company })
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'No se pudo traer la empresa'
        if (active) setResult({ id, error: message })
      })

    return () => {
      active = false
    }
  }, [user, id])

  function currentUser() {
    if (!user) throw new Error('Tu sesión terminó. Volvé a entrar.')
    return user
  }

  async function update(input: CompanyInput) {
    const company = await updateCompany(currentUser(), id, input)
    setResult({ id, company })
  }

  async function setActive(active: boolean) {
    const company = await setCompanyActive(currentUser(), id, active)
    setResult({ id, company })
  }

  const ready = result.id === id // si cambiás de empresa, la vieja no se muestra

  return {
    company: ready ? result.company : undefined,
    loading: !ready,
    error: ready ? result.error : undefined,
    update,
    setActive,
  }
}