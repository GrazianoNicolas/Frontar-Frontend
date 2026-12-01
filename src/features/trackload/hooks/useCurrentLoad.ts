import { createContext, useContext } from 'react'
import type { useLoad } from './useLoad'

// Lo que devuelve useLoad, pero con el MIC ya cargado (LoadWorkspace no dibuja nada hasta tenerlo).
type CurrentLoad = Omit<ReturnType<typeof useLoad>, 'load' | 'loading' | 'error'> & {
  load: NonNullable<ReturnType<typeof useLoad>['load']>
}

export const CurrentLoadContext = createContext<CurrentLoad | null>(null)

// El MIC abierto en las "ventanas". Lo usan la vista del MIC y la de cada CRT.
export function useCurrentLoad() {
  const value = useContext(CurrentLoadContext)
  if (!value) throw new Error('useCurrentLoad tiene que usarse adentro de <LoadWorkspace>')
  return value
}