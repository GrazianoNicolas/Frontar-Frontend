import { useParams } from 'react-router'
import { WaybillDetail } from '@/features/trackload'

export function WaybillDetailPage() {
  const { waybillNumber = '' } = useParams()
  return <WaybillDetail number={waybillNumber} />
}