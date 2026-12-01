import { useEffect, useState } from 'react'
import { getLoadsBoard } from '../api/loadsService'
import type { LoadsBoard } from '../types'

const REFRESH_MINUTES = 5

// El tablero del Inicio. Se vuelve a pedir cada 5 minutos: un atraso aparece solo, sin recargar.
export function useLoadsBoard() {
  const [board, setBoard] = useState<LoadsBoard>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    let active = true

    function load() {
      getLoadsBoard()
        .then((data) => {
          if (active) {
            setBoard(data)
            setError(undefined)
          }
        })
        .catch((error: unknown) => {
          if (active) setError(error instanceof Error ? error.message : 'No se pudo traer el tablero')
        })
    }

    load()
    const timer = setInterval(load, REFRESH_MINUTES * 60 * 1000)

    return () => {
      active = false
      clearInterval(timer) // si te vas del Inicio, deja de pedir
    }
  }, [])

  return { board, loading: !board && !error, error }
}