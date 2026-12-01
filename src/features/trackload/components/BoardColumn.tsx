import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import type { BoardItem } from '../types'
import { BoardCard } from './BoardCard'

type BoardColumnProps = {
  title: string
  icon: ReactNode
  items: BoardItem[]
  empty: string
  limit?: number // cuántas mostrar; si hay más, aparece "Ver todas"
  tone?: 'default' | 'danger'
}

export function BoardColumn({ title, icon, items, empty, limit, tone = 'default' }: BoardColumnProps) {
  const visible = limit ? items.slice(0, limit) : items
  const hidden = items.length - visible.length

  return (
    <section
      className={cn(
        'flex flex-col gap-3 rounded-xl border bg-muted/50 p-3',
        tone === 'danger' && 'border-red-200 bg-red-50/60',
      )}
    >
      <header className="flex items-center gap-2 px-1">
        {icon}
        <h2 className={cn('font-semibold', tone === 'danger' && 'text-red-700')}>{title}</h2>
        <span
          className={cn(
            'ml-auto rounded-full bg-background px-2 py-0.5 text-xs font-medium tabular-nums',
            tone === 'danger' && items.length > 0 && 'bg-red-600 text-white',
          )}
        >
          {items.length}
        </span>
      </header>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed bg-background/60 p-4 text-center text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="grid gap-2">
          {visible.map((item) => (
            <BoardCard key={item.load.id} item={item} />
          ))}
        </ul>
      )}

      {hidden > 0 && (
        <Link to="/loads" className="px-1 text-sm font-medium text-blue-700 hover:underline">
          Ver {hidden} más →
        </Link>
      )}
    </section>
  )
}