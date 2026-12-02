import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { useCurrentLoad } from '../hooks/useCurrentLoad'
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
  number: string
}

// La ventana de una CRT. Busca su CRT adentro del MIC que ya trajo LoadWorkspace.
export function WaybillDetail({ number }: WaybillDetailProps) {
  const { load, changeWaybillsStatus, saveNote, addFile, removeFile } = useCurrentLoad()

  const waybill = load.waybills.find((w) => w.number === number)
  if (!waybill) return <p className="text-red-600">No encontramos esa carta de porte en el {load.mic}.</p>

  return (
    <div className="grid gap-6">
      <DetailHeader
        back={{ to: '/loads', label: 'Mis cargas' }}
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
          // Si el MIC se finalizó, sus CRT quedan como estaban: ya no se cambian.
          !load.closure && (
            <ChangeStatusMenu
              current={waybill.status}
              onChange={(status) => changeWaybillsStatus([waybill.number], status)}
            />
          )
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