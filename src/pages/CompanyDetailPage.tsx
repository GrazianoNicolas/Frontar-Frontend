import { useParams } from 'react-router'
import { CompanyDetail } from '@/features/company'
import { CompanyLoads } from '@/features/trackload'

// La página junta dos features: los datos de la empresa y sus cargas.
export function CompanyDetailPage() {
  const { companyId = '' } = useParams()

  return (
    <CompanyDetail companyId={companyId}>
      <CompanyLoads companyId={companyId} />
    </CompanyDetail>
  )
}