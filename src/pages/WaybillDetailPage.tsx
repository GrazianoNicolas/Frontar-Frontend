import { useParams } from 'react-router'
import { WaybillDetail } from '@/features/trackload'

export function WaybillDetailPage() {
  const { loadId = '', waybillNumber = '' } = useParams()
  return <WaybillDetail loadId={loadId} number={waybillNumber} />
}