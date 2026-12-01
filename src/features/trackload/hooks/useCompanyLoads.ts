import { useEffect, useState } from 'react'
import { getCompanyLoads } from '../api/loadsService'
import type { Load } from '../types'

type Result = {
  companyId?: string
  loads?: Load[]
  error?: string
}

export function useCompanyLoads(companyId: string) {
  const [result, setResult] = useState<Result>({})

  useEffect(() => {
    let active = true

    getCompanyLoads(companyId)
      .then((loads) => {
        if (active) setResult({ companyId, loads })
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'No se pudieron traer las cargas'
        if (active) setResult({ companyId, error: message })
      })

    return () => {
      active = false
    }
  }, [companyId])

  const ready = result.companyId === companyId

  return {
    loads: ready ? (result.loads ?? []) : [],
    loading: !ready,
    error: ready ? result.error : undefined,
  }
}