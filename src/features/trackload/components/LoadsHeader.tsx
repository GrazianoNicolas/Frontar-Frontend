import { History, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { useAuth } from '@/features/auth'

export function LoadsHeader() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin' // el Historial, por ahora, sólo lo ve el admin

  return (
    <header className="flex items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Mis cargas</h1>
        <p className="mt-1 text-sm text-muted-foreground">Seguimiento de viajes y documentación internacional.</p>
      </div>
      <div className="flex shrink-0 gap-2">
        {isAdmin && (
          <Link to="/loads/history" className={buttonVariants({ variant: 'outline' })}>
            <History />
            <span className="hidden sm:inline">Historial</span>
          </Link>
        )}
        <Link to="/loads/new" className={buttonVariants()}>
          <Plus />
          Nueva<span className="hidden sm:inline"> carga</span>
        </Link>
      </div>
    </header>
  )
}