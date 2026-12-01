import { Outlet, useParams } from 'react-router'
import { LoadWorkspace } from '@/features/trackload'

// Layout del viaje: arriba las ventanas (MIC y CRT) y abajo la que esté abierta.
export function LoadPage() {
  const { loadId = '' } = useParams()
  return (
    <LoadWorkspace loadId={loadId}>
      <Outlet />
    </LoadWorkspace>
  )
}