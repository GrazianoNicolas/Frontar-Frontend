import { useParams } from 'react-router'
import { LoadDetail } from '@/features/trackload'

export function LoadDetailPage() {
  const { loadId = '' } = useParams()
  return <LoadDetail loadId={loadId} />
}