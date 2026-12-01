import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth'
import {
  createCompany,
  listCompanies,
  setCompaniesActive,
  setCompanyActive,
  updateCompany,
} from '../api/companyService'
import type { Company, CompanyInput } from '../types'

export function useCompanies() {
  const { user } = useAuth()
  const [companies, setCompanies] = useState<Company[] | null>(null) // null = todavía no llegaron
  const [error, setError] = useState<string>()

  useEffect(() => {
    if (!user) return
    let active = true

    listCompanies(user)
      .then((list) => {
        if (active) setCompanies(list)
      })
      .catch((error: unknown) => {
        if (active) setError(error instanceof Error ? error.message : 'No se pudieron traer las empresas')
      })

    return () => {
      active = false
    }
  }, [user])

  // Cambia una empresa de la lista sin volver a pedir todo.
  function replace(company: Company) {
    setCompanies((prev) => prev?.map((c) => (c.id === company.id ? company : c)) ?? null)
  }

  function currentUser() {
    if (!user) throw new Error('Tu sesión terminó. Volvé a entrar.')
    return user
  }

  async function create(input: CompanyInput) {
    const company = await createCompany(currentUser(), input)
    setCompanies((prev) => [...(prev ?? []), company])
  }
  
  async function setManyActive(ids: string[], active: boolean) {
    const changed = await setCompaniesActive(currentUser(), ids, active)
    const byId = new Map(changed.map((c) => [c.id, c]))
    setCompanies((prev) => prev?.map((c) => byId.get(c.id) ?? c) ?? null)
  }
  async function update(id: string, input: CompanyInput) {
    replace(await updateCompany(currentUser(), id, input))
  }

  async function setActive(id: string, active: boolean) {
    replace(await setCompanyActive(currentUser(), id, active))
  }

  return {
    companies: companies ?? [],
    loading: companies === null && !error,
    error,
    create,
    update,
    setActive,
    setManyActive,
  }
}