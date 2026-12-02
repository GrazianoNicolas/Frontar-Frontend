

import { CompanyScreen } from '@/features/company'
// import {Navigate, useLocation} from 'react-router';

export function CompanyPage() {
   
    // const location = useLocation()
    // const from = (location.state as { from?: string } | null)?.from ?? '/'

    // if (user) return <Navigate to={from} replace/>

  return (
    <section className="grid gap-2">
      <CompanyScreen />
    </section>
  )
}
  