import { useAuth } from '@/features/auth'
import { LoadsBoard } from '@/features/trackload'

export function InicioPage() {
  const { user } = useAuth()

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Hola, {user?.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Así están tus viajes ahora. Empezá por la columna roja.</p>
      </header>
      <LoadsBoard />
    </div>
  )
}