import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { CurrentLoadContext } from '../hooks/useCurrentLoad'
import { useLoad } from '../hooks/useLoad'
import { LoadTabs } from './LoadTabs'

type LoadWorkspaceProps = {
  loadId: string
  children: ReactNode // la ventana abierta: el MIC o una CRT
}

// Pide el MIC UNA vez y lo comparte con todas sus ventanas.
// Por eso pasar del MIC a una CRT (o de una CRT a otra) es instantáneo: no se vuelve a pedir nada.
export function LoadWorkspace({ loadId, children }: LoadWorkspaceProps) {
  const { load, loading, error, ...actions } = useLoad(loadId)

  if (loading) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-12" />
        <Skeleton className="h-16" />
        <Skeleton className="h-60" />
      </div>
    )
  }
  if (error || !load) return <p className="text-red-600">{error ?? 'No encontramos esa carga.'}</p>

  return (
    <CurrentLoadContext value={{ load, ...actions }}>
      {/* minmax(0,1fr): que la fila de pestañas se deslice adentro y no estire la página en el celular */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <LoadTabs load={load} />
        {children}
      </div>
    </CurrentLoadContext>
  )
}