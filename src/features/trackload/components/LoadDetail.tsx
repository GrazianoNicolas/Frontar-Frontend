import { ArrowRight } from 'lucide-react'
import { useSelection } from '@/shared/hooks/useSelection'
import { useCurrentLoad } from '../hooks/useCurrentLoad'
import { formatDate, formatDateTime } from '../utils/format'
import { getNextStep } from '../utils/progress'
import { getOutcome, isActiveLoad } from '../utils/lifecycle'
import { AttachmentsCard } from './AttachmentsCard'
import { ClosureAlert } from './ClosureAlert'
import { CloseLoadDialog } from './CloseLoadDialog'
import { CustomsTimeline } from './CustomsTimeline'
import { NextStepButton } from './NextStepButton'
import { DelayAlert } from './DelayAlert'
import { DetailHeader } from './DetailHeader'
import { InfoList } from './InfoList'
import { InternalNoteCard } from './InternalNoteCard'
import { LoadParties } from './LoadParties'
import { OutcomeBadge } from './OutcomeBadge'
import { StatusBadge } from './StatusBadge'
import { StatusSelectionBar } from './StatusSelectionBar'
import { WaybillsTable } from './WaybillsTable'

// La ventana del MIC: las tres empresas, el camión y sus CRT. El MIC lo trae LoadWorkspace.
export function LoadDetail() {
  const { load, changeWaybillsStatus, saveNote, addFile, removeFile, advance, close } = useCurrentLoad()
  const selection = useSelection()

  const nextStep = getNextStep(load) // null = ya terminó
  const outcome = getOutcome(load) // null = sigue en viaje
  // Si ya no está en Mis cargas (finalizado o entregado hace más de 30 días), "volver" lleva al Historial.
  const back = isActiveLoad(load, new Date())
    ? { to: '/loads', label: 'Mis cargas' }
    : { to: '/loads/history', label: 'Historial' }
  const { sender, receiver } = load.waybills[0] // en un MIC, todas las CRT van del mismo remitente al mismo destinatario
  const selected = load.waybills.filter((waybill) => selection.isSelected(waybill.number)).map((w) => w.number)

  return (
    <div className="grid gap-6">
      <DetailHeader
        back={back}
        title={load.mic}
        badge={outcome ? <OutcomeBadge outcome={outcome} /> : <StatusBadge status={load.status} />}
        subtitle={`Manifiesto internacional de carga · Salió el ${formatDate(load.departedAt)}`}
        actions={
          nextStep && (
            <div className="flex flex-wrap items-start gap-2">
              <CloseLoadDialog mic={load.mic} onClose={close} />
              <NextStepButton step={nextStep} onAdvance={advance} withLabel />
            </div>
          )
        }
      />

      {load.closure && <ClosureAlert closure={load.closure} />}
      {load.delay && !load.closure && <DelayAlert delay={load.delay} />}

      <LoadParties carrier={load.carrier} sender={sender} receiver={receiver} />

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <CustomsTimeline load={load} onAdvance={advance} />
        <div className="grid gap-4">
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
              { label: 'Salida', value: formatDateTime(load.departedAt) },
              {
                label: 'Llegada esperada a destino',
                value: formatDateTime(load.expectedAtDestination),
              },
            ]}
          />
          <InfoList
            title="Camión"
            items={[
              { label: 'Patente del camión', value: load.truck.plate },
              {
                label: 'Patente del semirremolque',
                value: load.truck.trailerPlate,
              },
              { label: 'Chofer', value: load.truck.driver },
              { label: 'Documento', value: load.truck.driverId },
            ]}
          />
        </div>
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