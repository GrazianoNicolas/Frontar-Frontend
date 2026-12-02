import type { ClosureReason, LoadClosure, LoadDetail } from '../types'
import { buildLoadDetail } from './demoLoadDetails'
import { DEMO_LOADS } from './demoLoads'

// Viajes que ya terminaron, de los últimos cuatro meses, para tener algo que mostrar en el Historial.
// Los que se entregaron hace menos de 30 días también aparecen en Mis cargas → Entregada.

const DAY = 24 * 60 * 60 * 1000

function shift(iso: string, days: number) {
  return new Date(new Date(iso).getTime() - days * DAY).toISOString()
}
function shiftOrNull(iso: string | null, days: number) {
  return iso === null ? null : shift(iso, days)
}

// Corre todas las fechas del viaje `days` días para atrás.
function moveBack(load: LoadDetail, days: number): LoadDetail {
  return {
    ...load,
    departedAt: shift(load.departedAt, days),
    expectedAtDestination: shift(load.expectedAtDestination, days),
    deliveredAt: shiftOrNull(load.deliveredAt, days),
    customsStops: load.customsStops.map((stop) => ({
      ...stop,
      expectedAt: shift(stop.expectedAt, days),
      enteredAt: shiftOrNull(stop.enteredAt, days),
      leftAt: shiftOrNull(stop.leftAt, days),
    })),
    attachments: load.attachments.map((a) => ({ ...a, uploadedAt: shift(a.uploadedAt, days) })),
    waybills: load.waybills.map((w) => ({
      ...w,
      issuedAt: shift(w.issuedAt, days),
      attachments: w.attachments.map((a) => ({ ...a, uploadedAt: shift(a.uploadedAt, days) })),
    })),
  }
}

const NOTES: Record<ClosureReason, string[]> = {
  voided: ['Se cargó dos veces el mismo MIC.', 'Patente del camión mal cargada; se hizo un MIC nuevo.'],
  incident: [
    'Choque en la ruta 7 a la altura de Uspallata. Chofer bien; la mercadería pasó a otro camión.',
    'Rotura de motor en el paso. El transportista mandó otro camión con un MIC nuevo.',
  ],
  other: ['El cliente canceló el envío en la aduana de salida.', 'Mercadería retenida por SENASA. Vuelve a origen.'],
}

// Uno de cada nueve se anula, uno de cada once tiene un incidente y uno de cada trece se cierra por otro motivo.
function reasonFor(n: number): ClosureReason | null {
  if (n % 9 === 4) return 'voided'
  if (n % 11 === 7) return 'incident'
  if (n % 13 === 10) return 'other'
  return null
}

function closeByHand(load: LoadDetail, reason: ClosureReason, n: number): LoadDetail {
  // Anulada: no llegó a ninguna aduana. Incidente u otro: pasó la primera y ahí se cortó.
  const keep = reason === 'voided' ? 0 : 1
  const customsStops = load.customsStops.map((stop, i) =>
    i < keep ? stop : { ...stop, enteredAt: null, leftAt: null },
  )
  const lastTime = customsStops[keep - 1]?.leftAt ?? load.departedAt
  const closure: LoadClosure = {
    reason,
    note: NOTES[reason][n % 2],
    closedAt: new Date(new Date(lastTime).getTime() + 3 * 60 * 60 * 1000).toISOString(),
    closedBy: n % 2 ? 'Nico' : 'Ana',
  }
  return {
    ...load,
    status: 'in_transit', // se queda en el estado en que estaba cuando se cortó
    deliveredAt: null,
    customsStops,
    waybills: load.waybills.map((w) => ({ ...w, status: 'in_transit' })),
    closure,
  }
}

// 60 viajes, uno cada dos días hacia atrás (del día 1 al 120).
export const DEMO_HISTORY: LoadDetail[] = Array.from({ length: 60 }, (_, i) => {
  const base = DEMO_LOADS[i % DEMO_LOADS.length]
  const n = i + 40 // otro número que las de Mis cargas, para que varíen los datos
  const load = buildLoadDetail({ ...base, id: `h${i + 1}`, mic: `MIC-${1100 + 60 - i}`, status: 'delivered' }, n)
  const moved = moveBack(load, 1 + i * 2)
  const reason = reasonFor(i)
  return reason ? closeByHand(moved, reason, i) : moved
})