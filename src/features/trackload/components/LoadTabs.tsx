import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import type { LoadDetail, LoadStatus } from '../types'

const DOT: Record<LoadStatus, string> = {
  in_transit: 'bg-emerald-500',
  customs: 'bg-amber-500',
  delivered: 'bg-slate-400',
}

type LoadTabsProps = {
  load: LoadDetail
}

// Las "ventanas" del viaje: el MIC y cada una de sus CRT, como pestañas.
// Queda fija arriba al bajar, así en el celular saltás de una a otra sin volver atrás.
export function LoadTabs({ load }: LoadTabsProps) {
  const list = useRef<HTMLUListElement>(null)
  const { pathname } = useLocation()

  // Si la pestaña abierta quedó fuera de la pantalla (por ejemplo, la última CRT), la traemos a la vista.
  useEffect(() => {
    list.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [pathname])

  const tabs = [
    { to: `/loads/${load.id}`, label: load.mic, status: load.status, late: load.delay !== null },
    ...load.waybills.map((waybill) => ({
      to: `/loads/${load.id}/crt/${waybill.number}`,
      label: waybill.number,
      status: waybill.status,
      late: waybill.delay !== null,
    })),
  ]

  return (
    <nav
      aria-label={`Documentos del ${load.mic}`}
      className="sticky top-0 z-10 -mx-4 border-b bg-background/95 px-4 backdrop-blur lg:mx-0 lg:rounded-xl lg:border lg:px-2"
    >
      <ul ref={list} className="flex gap-1 overflow-x-auto py-2">
        {tabs.map((tab, i) => (
          <li key={tab.to} className="flex shrink-0 items-center">
            {/* Una rayita separa el MIC de sus CRT */}
            {i === 1 && <span className="mr-1 h-5 w-px bg-border" aria-hidden />}
            <NavLink
              to={tab.to}
              end // el MIC sólo queda marcado en su página, no en las de sus CRT
              replace // cambiar de pestaña no llena el historial: "Atrás" vuelve a la lista
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                  isActive && 'bg-brand text-white hover:bg-brand hover:text-white',
                )
              }
            >
              <span className={cn('size-2 rounded-full', DOT[tab.status])} aria-hidden />
              {tab.label}
              {tab.late && (
                <span className="rounded bg-red-600 px-1 text-[10px] font-bold text-white" title="Atrasada">
                  !
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}