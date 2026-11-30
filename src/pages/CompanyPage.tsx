
import { useAuth } from '@/features/auth'
import { CompanyScreen } from '@/features/company'

export function CompanyPage() {
    const { user } = useAuth();

  return (
    <section className="grid gap-2">
      <CompanyScreen />
    </section>
  )
}
  