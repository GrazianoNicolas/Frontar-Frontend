import { useAuth } from '@/features/auth'
// import {Navigate, useLocation} from 'react-router';

export function InicioPage() {
  const {user}=useAuth();
    // const location = useLocation()
    // const from = (location.state as { from?: string } | null)?.from ?? '/'

    // if (user) return <Navigate to={from} replace/>

  return (
    <section className="grid gap-2">
      <h1 className="text-2xl font-semibold">CompanyPage</h1>
      <p>Bienvenido. Desde el menú de arriba podés moverte por la app.</p>
    </section>
  )
}