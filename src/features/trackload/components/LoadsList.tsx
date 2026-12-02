import { useState } from 'react'
import type { Selection } from '@/shared/hooks/useSelection'
import type { Load, LoadsView } from '../types'
import { LoadCard } from './LoadCard'
import { LoadsTable } from './LoadsTable'
import { ViewToggle } from './ViewToggle'

type LoadsListProps = {
  loads: Load[]
  total?: number
  selection?: Selection
  onAdvance?: (id: string) => Promise<void>
}

export function LoadsList({ loads, total, selection, onAdvance }: LoadsListProps) {
  const [view, setView] = useState<LoadsView>('cards')

  const cards = (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {loads.map((load) => (
        <LoadCard
          key={load.id}
          load={load}
          selected={selection?.isSelected(load.id)}
          onToggle={selection ? () => selection.toggle(load.id) : undefined}
          onAdvance={onAdvance ? () => onAdvance(load.id) : undefined}
        />
      ))}
    </div>
  )

  return (
    <section className="flex flex-1 flex-col gap-3">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{total ?? loads.length} cargas</span>
        <div className="hidden lg:block">
          <ViewToggle view={view} onChange={setView} />
        </div>
      </div>

      {view === 'cards' ? (
        cards
      ) : (
        <>
          <div className="lg:hidden">{cards}</div>
          <div className="hidden lg:block">
            <LoadsTable loads={loads} selection={selection} onAdvance={onAdvance} />
          </div>
        </>
      )}
    </section>
  )
}