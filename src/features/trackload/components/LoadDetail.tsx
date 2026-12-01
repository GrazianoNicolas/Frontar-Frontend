import { ArrowRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useSelection } from '@/shared/hooks/useSelection'
import { useLoad } from '../hooks/useLoad'
import { formatDate, formatDateTime } from '../utils/format'
import { AttachmentsCard } from './AttachmentsCard'
import { ChangeStatusMenu } from './ChangeStatusMenu'
import { DelayAlert } from './DelayAlert'
import { DetailHeader } from './DetailHeader'
import { InfoList } from './InfoList'
import { InternalNoteCard } from './InternalNoteCard'
import { LoadParties } from './LoadParties'
import { StatusBadge } from './StatusBadge'
import { StatusSelectionBar } from './StatusSelectionBar'
import { WaybillsTable } from './WaybillsTable'

type LoadDetailProps = {
  loadId: string
}

// "Ver operación": el MIC completo, con las tres empresas, el camión y sus CRT.
export function LoadDetail({ loadId }: LoadDetailProps) {
  const { load, loading, error, changeStatus, changeWaybillsStatus, saveNote, addFile, removeFile } = useLoad(loadId)
  const selection = useSelection()

  if (loading) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-16" />
        <Skeleton className="h-40" />
        <Skeleton className="h-60" />
      </div>
    )
  }
  if (error || !load) return <p className="text-red-600">{error ?? 'No encontramos esa carga.'}</p>

  const { sender, receiver } = load.waybills[0] // en un MIC, todas las CRT van del mismo remitente al mismo destinatario
  const selected = load.waybills.filter((waybill) => selection.isSelected(waybill.number)).map((w) => w.number)

  return (
    <div className="grid gap-6">
      <DetailHeader
        back={{ to: '/loads', label: 'Mis cargas' }}
        title={load.mic}
        badge={<StatusBadge status={load.status} />}
        subtitle={`Manifiesto internacional de carga · Salió el ${formatDate(load.departedAt)}`}
        actions={<ChangeStatusMenu current={load.status} onChange={changeStatus} />}
      />

      {load.delay && <DelayAlert delay={load.delay} />}

      <LoadParties carrier={load.carrier} sender={sender} receiver={receiver} />

      <div className="grid gap-4 lg:grid-cols-2">
        <InfoList
          title="Recorrido"
          items={[
            {
              label: 'Desde → hasta',
              value: (
                <span className="flex flex-wrap items-center gap-1.5">
                  {load.origin.city}, {load.origin.country}
                  <ArrowRight className="size-4 text-muted-foreground" />
                  {load.destination.city}, {load.destination.country}
                </span>
              ),
            },
            { label: 'Paso fronterizo', value: load.location },
            { label: 'Aduana de partida', value: load.customsExit },
            { label: 'Aduana de destino', value: load.customsEntry },
            { label: 'Llegada esperada a la aduana', value: formatDateTime(load.expectedAtCustoms) },
            { label: 'Llegada esperada a destino', value: formatDateTime(load.expectedAtDestination) },
          ]}
        />
        <InfoList
          title="Camión"
          items={[
            { label: 'Patente del camión', value: load.truck.plate },
            { label: 'Patente del semirremolque', value: load.truck.trailerPlate },
            { label: 'Chofer', value: load.truck.driver },
            { label: 'Documento', value: load.truck.driverId },
          ]}
        />
      </div>

      {/* null = son del MIC (no de una CRT) */}
      <div className="grid gap-4 lg:grid-cols-2">
        <InternalNoteCard key={load.internalNote} note={load.internalNote} onSave={(note) => saveNote(null, note)} />
        <AttachmentsCard
          files={load.attachments}
          onAdd={(file) => addFile(null, file)}
          onRemove={(fileId) => removeFile(null, fileId)}
        />
      </div>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">Cartas de porte ({load.waybills.length})</h2>
        {selected.length > 0 && (
          <StatusSelectionBar
            count={selected.length}
            noun={['CRT', 'CRT']}
            onChangeStatus={(status) => changeWaybillsStatus(selected, status)}
            onClear={selection.clear}
          />
        )}
        <WaybillsTable loadId={load.id} waybills={load.waybills} selection={selection} />
      </section>
    </div>
  )
}