import { ProfileScreen } from '@/features/profile';
// import {useAuth} from '@/features/auth';
// import {Navigate, useLocation} from 'react-router';

export function PerfilPage() {
  //  const {user}=useAuth();
  //   const location = useLocation()
  //   const from = (location.state as { from?: string } | null)?.from ?? '/'

  //   if (user) return <Navigate to={from} replace/>
  return <ProfileScreen />
}