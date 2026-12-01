import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

type DetailHeaderProps = {
  back: { to: string; label: string }
  title: string
  subtitle: ReactNode
  badge: ReactNode
  actions?: ReactNode
}

// La cabecera del MIC y del CRT: volver, título con su estado, y el botón para cambiarlo.
export function DetailHeader({ back, title, subtitle, badge, actions }: DetailHeaderProps) {
  return (
    <header className="grid gap-3">
      <Link to={back.to} className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />
        {back.label}
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">{title}</h1>
        {badge}
        {actions && <div className="ml-auto">{actions}</div>}
      </div>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </header>
  )
}