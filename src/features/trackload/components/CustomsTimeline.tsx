import { useState, type ReactNode } from 'react'
import { AlertTriangle, Check, Clock, Flag, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { CustomsMove, CustomsStop, LoadDetail } from '../types'
import { nextStop } from '../utils/delay'
import { formatDateTime, formatDuration, formatHours } from '../utils/format'

type CustomsTimelineProps = {
  load: LoadDetail
  onRegister: (stopId: string, move: CustomsMove) => Promise<void>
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
// En la aduana que sigue aparece el botón para registrar el ingreso o el egreso.
export function CustomsTimeline({ load, onRegister }: CustomsTimelineProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const next = nextStop(load.customsStops)
  const delivered = load.status === 'delivered'

  function stateOf(stop: CustomsStop): StepState {
    if (stop.leftAt) return 'done'
    if (stop.enteredAt) return 'inside'
    if (stop.id === next?.id && load.delay?.place === stop.office) return 'late'
    return 'pending'
  }

  async function register(stopId: string, move: CustomsMove) {
    setBusy(true)
    setError(undefined)
    try {
      await onRegister(stopId, move)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo registrar')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recorrido por aduanas</CardTitle>
        <CardDescription>Por qué aduanas pasa el camión y a qué hora entró y salió de cada una.</CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="grid">
          <Step marker="start" title={`Salida de ${load.origin.city}`} subtitle={load.origin.country}>
            <p className="text-sm text-muted-foreground">Salió el {formatDateTime(load.departedAt)}</p>
          </Step>

          {load.customsStops.map((stop) => {
            const state = stateOf(stop)
            const canRegister = !delivered && stop.id === next?.id
            return (
              <Step key={stop.id} marker={state} title={stop.office} subtitle={stop.country}>
                <dl className="grid grid-cols-2 gap-2 text-sm sm:max-w-md">
                  <TimeBox label="Ingreso" value={stop.enteredAt} expectedAt={stop.expectedAt} />
                  <TimeBox label="Egreso" value={stop.leftAt} />
                </dl>
                {state === 'done' && stop.enteredAt && stop.leftAt && (
                  <p className="text-sm text-muted-foreground">
                    Estuvo {formatDuration(stop.enteredAt, stop.leftAt)} en la aduana
                  </p>
                )}
                {state === 'inside' && <p className="text-sm font-medium text-amber-700">Está adentro de la aduana</p>}
                {state === 'late' && load.delay && (
                  <p className="text-sm font-medium text-red-700">
                    No llegó: {formatHours(load.delay.hours)} de atraso
                  </p>
                )}
                {canRegister && (
                  <div>
                    <Button
                      size="sm"
                      variant={stop.enteredAt ? 'outline' : 'default'}
                      disabled={busy}
                      onClick={() => register(stop.id, stop.enteredAt ? 'out' : 'in')}
                    >
                      {busy ? 'Guardando…' : stop.enteredAt ? 'Registrar egreso' : 'Registrar ingreso'}
                    </Button>
                  </div>
                )}
                {canRegister && error && <p className="text-sm text-red-600">{error}</p>}
              </Step>
            )
          })}

          <Step
            marker={delivered ? 'done' : 'end'}
            title={`Llegada a ${load.destination.city}`}
            subtitle={load.destination.country}
            last
          >
            <p className="text-sm text-muted-foreground">
              {delivered ? 'Entregada' : `Llegada esperada: ${formatDateTime(load.expectedAtDestination)}`}
            </p>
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