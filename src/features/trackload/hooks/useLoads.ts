import { useEffect, useState } from 'react'
import { advanceLoads, getLoads } from '../api/loadsService'
import type { LoadsPage, LoadsParams } from '../types'

type Result = {
  key: string
  data?: LoadsPage
  error?: string
}

export function useLoads({ page, limit, search = '', status }: LoadsParams) {
  // `version` sube cada vez que cambiamos algo, así la lista se vuelve a pedir.
  const [version, setVersion] = useState(0)
  const key = `${page}:${limit}:${search}:${status ?? 'all'}:${version}`
  const [result, setResult] = useState<Result>({ key: '' })

  useEffect(() => {
    let active = true

    getLoads({ page, limit, search, status })
      .then((data) => {
        if (active) setResult({ key, data })
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'No se pudieron traer las cargas'
        if (active) setResult({ key, error: message })
      })

    return () => {
      active = false
    }
  }, [key, page, limit, search, status])

  // "Siguiente" en una tarjeta (o en varias tildadas).
  async function advance(ids: string[]) {
    await advanceLoads(ids)
    setVersion((v) => v + 1)
  }

  return {
    advance,
    loads: result.data?.items ?? [],
    total: result.data?.total ?? 0,
    summary: result.data?.summary,
    loading: result.key !== key,
    error: result.error,
  }
}