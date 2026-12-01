import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Skeleton } from '@/components/ui/skeleton'
import { useLoad } from '../hooks/useLoad'
import { formatDate, formatNumber, formatUsd } from '../utils/format'
import { AttachmentsCard } from './AttachmentsCard'
import { ChangeStatusMenu } from './ChangeStatusMenu'
import { DelayAlert } from './DelayAlert'
import { DetailHeader } from './DetailHeader'
import { InfoList } from './InfoList'
import { InternalNoteCard } from './InternalNoteCard'
import { LoadParties } from './LoadParties'
import { StatusBadge } from './StatusBadge'

type WaybillDetailProps = {
  loadId: string
  number: string
}

// Una carta de porte (CRT). Pide el MIC entero y busca adentro la CRT: así sabemos el camión y el transportista.
export function WaybillDetail({ loadId, number }: WaybillDetailProps) {
  const { load, loading, error, changeWaybillsStatus, saveNote, addFile, removeFile } = useLoad(loadId)

  if (loading) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-16" />
        <Skeleton className="h-40" />
      </div>
    )
  }

  const waybill = load?.waybills.find((w) => w.number === number)
  if (error || !load || !waybill) return <p className="text-red-600">{error ?? 'No encontramos esa carta de porte.'}</p>

  return (
    <div className="grid gap-6">
      <DetailHeader
        back={{ to: `/loads/${load.id}`, label: load.mic }}
        title={waybill.number}
        badge={<StatusBadge status={waybill.status} />}
        subtitle={
          <>
            Carta de porte del{' '}
            <Link to={`/loads/${load.id}`} className="font-medium text-blue-700 hover:underline">
              {load.mic}
            </Link>{' '}
            · Emitida el {formatDate(waybill.issuedAt)}
          </>
        }
        actions={
          <ChangeStatusMenu current={waybill.status} onChange={(status) => changeWaybillsStatus([waybill.number], status)} />
        }
      />

      {waybill.delay && <DelayAlert delay={waybill.delay} />}

      <LoadParties carrier={load.carrier} sender={waybill.sender} receiver={waybill.receiver} />

      <div className="grid gap-4 lg:grid-cols-2">
        <InfoList
          title="Mercadería"
          items={[
            { label: 'Descripción', value: waybill.goods },
            { label: 'Bultos', value: formatNumber(waybill.packages) },
            { label: 'Peso bruto', value: `${formatNumber(waybill.weightKg)} kg` },
            { label: 'Valor declarado', value: formatUsd(waybill.valueUsd) },
            { label: 'Incoterm', value: waybill.incoterm },
          ]}
        />
        <InfoList
          title="Viaje"
          items={[
            {
              label: 'Desde → hasta',
              value: (
                <span className="flex flex-wrap items-center gap-1.5">
                  {load.origin.city}
                  <ArrowRight className="size-4 text-muted-foreground" />
                  {load.destination.city}
                </span>
              ),
            },
            { label: 'Paso fronterizo', value: load.location },
            { label: 'Camión', value: `${load.truck.plate} · ${load.truck.trailerPlate}` },
            { label: 'Chofer', value: load.truck.driver },
          ]}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <InternalNoteCard
          key={waybill.internalNote}
          note={waybill.internalNote}
          onSave={(note) => saveNote(waybill.number, note)}
        />
        <AttachmentsCard
          files={waybill.attachments}
          onAdd={(file) => addFile(waybill.number, file)}
          onRemove={(fileId) => removeFile(waybill.number, fileId)}
        />
      </div>
    </div>
  )
}