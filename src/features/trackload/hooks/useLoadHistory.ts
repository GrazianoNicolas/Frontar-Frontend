import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth'
import { getLoadHistory } from '../api/loadsService'
import type { DateRange, HistoryItem } from '../types'

type Result = {
  key: string
  items?: HistoryItem[]
  error?: string
}

// Los viajes cerrados entre dos fechas. Igual que useLoads: la key dice qué pedimos,
// y si la respuesta es de otra key, todavía está cargando.
export function useLoadHistory({ from, to }: DateRange) {
  const { user } = useAuth()
  const key = `${from}:${to}`
  const [result, setResult] = useState<Result>({ key: '' })

  useEffect(() => {
    let active = true

    // Sin sesión no hay a quién preguntarle si es admin: lo tratamos como un error más.
    const request = user ? getLoadHistory(user, { from, to }) : Promise.reject(new Error('Tenés que iniciar sesión.'))
    request
      .then((items) => {
        if (active) setResult({ key, items })
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'No se pudo traer el historial'
        if (active) setResult({ key, error: message })
      })

    return () => {
      active = false
    }
  }, [key, from, to, user])

  return {
    items: result.items ?? [],
    loading: result.key !== key,
    error: result.key === key ? result.error : undefined,
  }
}
