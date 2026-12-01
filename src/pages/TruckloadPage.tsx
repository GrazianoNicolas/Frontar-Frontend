import { LoadsHeader, PaginatedLoads } from '@/features/trackload'
// import {useAuth} from '@/features/auth';
// import {Navigate, useLocation} from 'react-router';

export function TruckloadPage() {
  //  const {user}=useAuth();
  //   const location = useLocation()
  //   const from = (location.state as { from?: string } | null)?.from ?? '/'

  //   if (user) return <Navigate to={from} replace/>

  return (
    <div className="flex flex-1 flex-col gap-5">
      <LoadsHeader />
      <PaginatedLoads />
    </div>
  )
}