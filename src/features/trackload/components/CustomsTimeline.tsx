import type { ReactNode } from 'react'
import { AlertTriangle, Check, Clock, Flag, MapPin } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { CustomsStop, LoadDetail } from '../types'
import { nextStop } from '../utils/delay'
import { formatDateTime, formatDuration, formatHours } from '../utils/format'
import { getNextStep } from '../utils/progress'
import { NextStepButton } from './NextStepButton'
 
type CustomsTimelineProps = {
  load: LoadDetail
  onAdvance: () => Promise<void>
}
 
type StepState = 'done' | 'inside' | 'late' | 'pending'
 
// Cómo se pinta el círculo de cada paso del recorrido.
const MARKERS: Record<StepState | 'start' | 'end', { icon: ReactNode; className: string }> = {
  start: { icon: <MapPin className="size-4" />, className: 'bg-brand text-white' },
  end: { icon: <Flag className="size-4" />, className: 'bg-muted text-muted-foreground' },
  done: { icon: <Check className="size-4" />, className: 'bg-emerald-600 text-white' },
  inside: { icon: <Clock className="size-4" />, className: 'bg-amber-500 text-white' },
  late: { icon: <AlertTriangle className="size-4" />, className: 'bg-red-600 text-white' },
  pending: { icon: null, className: 'border-2 border-muted-foreground/30 bg-background' },
}
 
// El recorrido del MIC: la salida, cada aduana (con su ingreso y egreso) y la llegada.
// En el paso que sigue aparece "Siguiente", y en cada paso hecho, cuánto tardó el camión.
export function CustomsTimeline({ load, onAdvance }: CustomsTimelineProps) {
  const next = nextStop(load.customsStops)
  const step = getNextStep(load) // null = entregada
  const delivered = load.status === 'delivered'
  // El último tramo (hasta destino) arranca cuando salió de la última aduana.
  const lastLeftAt = load.customsStops.at(-1)?.leftAt ?? load.departedAt
 
  function stateOf(stop: CustomsStop): StepState {
    if (stop.leftAt) return 'done'
    if (stop.enteredAt) return 'inside'
    if (stop.id === next?.id && load.delay?.place === stop.office) return 'late'
    return 'pending'
  }
 
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recorrido por aduanas</CardTitle>
        <CardDescription>
          Por qué aduanas pasa el camión, a qué hora entró y salió, y cuánto tardó en cada tramo.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="grid">
          <Step marker="start" title={`Salida de ${load.origin.city}`} subtitle={load.origin.country}>
            <p className="text-sm text-muted-foreground">Salió el {formatDateTime(load.departedAt)}</p>
          </Step>
 
          {load.customsStops.map((stop, i) => {
            const state = stateOf(stop)
            // El tramo hasta esta aduana empieza cuando salió del lugar anterior: el origen o la aduana de antes.
            const from = i === 0 ? load.departedAt : load.customsStops[i - 1].leftAt
            const times = [
              from && stop.enteredAt && `Tardó ${formatDuration(from, stop.enteredAt)} en llegar`,
              stop.enteredAt && stop.leftAt && `estuvo ${formatDuration(stop.enteredAt, stop.leftAt)} en la aduana`,
            ].filter(Boolean)
 
            return (
              <Step key={stop.id} marker={state} title={stop.office} subtitle={stop.country}>
                <dl className="grid grid-cols-2 gap-2 text-sm sm:max-w-md">
                  <TimeBox label="Ingreso" value={stop.enteredAt} expectedAt={stop.expectedAt} />
                  <TimeBox label="Egreso" value={stop.leftAt} />
                </dl>
                {times.length > 0 && <p className="text-sm text-muted-foreground">{times.join(' · ')}</p>}
                {state === 'inside' && <p className="text-sm font-medium text-amber-700">Está adentro de la aduana</p>}
                {state === 'late' && load.delay && (
                  <p className="text-sm font-medium text-red-700">
                    No llegó: {formatHours(load.delay.hours)} de atraso
                  </p>
                )}
                {step && stop.id === next?.id && <NextStepButton step={step} onAdvance={onAdvance} />}
              </Step>
            )
          })}
 
          <Step
            marker={delivered ? 'done' : 'end'}
            title={`Llegada a ${load.destination.city}`}
            subtitle={load.destination.country}
            last
          >
            {delivered && load.deliveredAt ? (
              <div className="grid gap-1 text-sm">
                <p className="font-medium">Entregada el {formatDateTime(load.deliveredAt)}</p>
                <p className="text-muted-foreground">
                  Tardó {formatDuration(lastLeftAt, load.deliveredAt)} desde la última aduana · viaje completo:{' '}
                  {formatDuration(load.departedAt, load.deliveredAt)}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {delivered ? 'Entregada' : `Llegada esperada: ${formatDateTime(load.expectedAtDestination)}`}
              </p>
            )}
            {step?.kind === 'deliver' && <NextStepButton step={step} onAdvance={onAdvance} />}
          </Step>
        </ol>
      </CardContent>
    </Card>
  )
}
 
type StepProps = {
  marker: keyof typeof MARKERS
  title: string
  subtitle: string
  last?: boolean
  children: ReactNode
}
 
// Un paso de la línea de tiempo: el círculo, la rayita que lo une con el siguiente y el contenido.
function Step({ marker, title, subtitle, last = false, children }: StepProps) {
  const { icon, className } = MARKERS[marker]
  return (
    <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3">
      <div className="flex flex-col items-center">
        <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', className)}>{icon}</span>
        {!last && <span className="w-px flex-1 bg-border" />}
      </div>
      <div className={cn('grid gap-2', !last && 'pb-6')}>
        <div className="pt-1">
          <p className="font-medium leading-tight">{title}</p>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
      </div>
    </li>
  )
}
 
type TimeBoxProps = {
  label: string
  value: string | null
  expectedAt?: string
}
 
// "Ingreso: 01/12, 10:30". Si todavía no pasó, muestra la hora esperada (o una raya).
function TimeBox({ label, value, expectedAt }: TimeBoxProps) {
  return (
    <div className="rounded-lg border px-3 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn('font-medium', !value && 'font-normal text-muted-foreground')}>
        {value ? formatDateTime(value) : expectedAt ? `Esperado ${formatDateTime(expectedAt)}` : '—'}
      </dd>
    </div>
  )
}
 