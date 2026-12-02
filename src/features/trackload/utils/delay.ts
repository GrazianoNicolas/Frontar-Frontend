import { DELAY_TOLERANCE_HOURS } from '../constants'
import type { CustomsStop, Delay, LoadStatus } from '../types'

const HOUR = 60 * 60 * 1000

type Trip = {
  customsStops: CustomsStop[]
  expectedAtDestination: string
}

// La próxima aduana que le falta: la primera de la que todavía no salió.
// undefined = ya pasó por todas.
export function nextStop(stops: CustomsStop[]) {
  return stops.find((stop) => stop.leftAt === null)
}

// ¿Está atrasado? Depende del recorrido y de qué hora es.
// - Si le falta llegar a una aduana: tenía que llegar a esa aduana a su `expectedAt`.
// - Si está adentro de una aduana: no está atrasado (está esperando el trámite).
// - Si ya pasó todas: tenía que llegar a destino a `expectedAtDestination`.
// - Entregada: nunca está atrasada.
// Es una función pura: le pasás `now`, así es fácil de probar con cualquier hora.
export function getDelay(status: LoadStatus, trip: Trip, now: Date): Delay | null {
  if (status === 'delivered') return null

  const stop = nextStop(trip.customsStops)
  if (stop?.enteredAt) return null

  const expectedAt = stop ? stop.expectedAt : trip.expectedAtDestination
  const late = now.getTime() - new Date(expectedAt).getTime()
  if (late < DELAY_TOLERANCE_HOURS * HOUR) return null

  return stop
    ? { kind: 'customs', hours: Math.floor(late / HOUR), expectedAt, place: stop.office }
    : { kind: 'destination', hours: Math.floor(late / HOUR), expectedAt }
}