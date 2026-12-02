import { BILLABLE, DELIVERED_VISIBLE_DAYS } from '../constants'
import type { DateRange, LoadClosure, LoadOutcome, LoadStatus } from '../types'

const DAY = 24 * 60 * 60 * 1000

type Trip = {
  status: LoadStatus
  deliveredAt: string | null
  closure: LoadClosure | null
}

// Cómo terminó. null = todavía está en viaje.
export function getOutcome(trip: Trip): LoadOutcome | null {
  if (trip.closure) return trip.closure.reason
  return trip.status === 'delivered' ? 'delivered' : null
}

// Cuándo terminó (entregada o finalizada). null = sigue en viaje.
export function getClosedAt(trip: Trip): string | null {
  return trip.closure?.closedAt ?? trip.deliveredAt
}

// ¿Se muestra en Mis cargas? Las que siguen en viaje, sí. Las entregadas, sólo los primeros 30 días.
// Las que se cerraron a mano (anuladas, incidentes…) ya no: están en el Historial.
// Igual que getDelay, recibe la hora: es una función pura.
export function isActiveLoad(trip: Trip, now: Date): boolean {
  if (trip.closure) return false
  if (trip.status !== 'delivered') return true
  if (!trip.deliveredAt) return true
  return now.getTime() - new Date(trip.deliveredAt).getTime() < DELIVERED_VISIBLE_DAYS * DAY
}

export function isBillable(outcome: LoadOutcome) {
  return BILLABLE[outcome]
}

// '2026-11-01' → el 1/11 a las 00:00 de tu hora. Sin la hora, new Date('2026-11-01') lo toma en UTC
// y en Argentina queda el 31/10 a las 21:00.
function startOfDay(date: string) {
  return new Date(`${date}T00:00:00`)
}

// ¿La fecha cae entre "desde" y "hasta"? Los dos días cuentan enteros.
export function isInRange(iso: string, { from, to }: DateRange) {
  const time = new Date(iso).getTime()
  return time >= startOfDay(from).getTime() && time < startOfDay(to).getTime() + DAY
}