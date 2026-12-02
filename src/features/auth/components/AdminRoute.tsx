import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth'

// Como ProtectedRoute, pero un escalón más: además de estar logueado, tenés que ser admin.
// Si no lo sos, te manda a Mis cargas. (El servicio igual lo vuelve a chequear: esto es sólo la pantalla.)
export function AdminRoute() {
  const { user } = useAuth()
  if (user?.role !== 'admin') return <Navigate to="/loads" replace />
  return <Outlet />
}