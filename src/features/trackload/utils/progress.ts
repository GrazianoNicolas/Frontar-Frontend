import type { CustomsStop, LoadClosure, LoadStatus, NextStep } from '../types'
import { nextStop } from './delay'

type Trip = {
  status: LoadStatus
  customsStops: CustomsStop[]
  destination: { city: string }
  closure?: LoadClosure | null
}

// Qué pasa cuando tocás "Siguiente". Sigue siempre el mismo orden:
// ingreso a la aduana → egreso → ingreso a la siguiente → egreso → … → entrega en destino.
export function getNextStep(trip: Trip): NextStep | null {
if (trip.status === 'delivered' || trip.closure) return null
  const stop = nextStop(trip.customsStops)
  if (!stop) return { kind: 'deliver', place: trip.destination.city }
  return { kind: stop.enteredAt ? 'leave' : 'enter', place: stop.office }
}