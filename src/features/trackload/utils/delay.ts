import { DELAY_TOLERANCE_HOURS } from '../constants'
import type { Delay, LoadStatus } from '../types'

const HOUR = 60 * 60 * 1000

type ExpectedTimes = {
  expectedAtCustoms: string
  expectedAtDestination: string
}

// ¿Está atrasado? Depende de en qué estado está y de qué hora es.
// - En tránsito: tenía que estar en la aduana a `expectedAtCustoms`.
// - En aduana: tenía que estar en destino a `expectedAtDestination`.
// - Entregada: nunca está atrasada.
// Es una función pura: le pasás `now`, así es fácil de probar con cualquier hora.
export function getDelay(status: LoadStatus, times: ExpectedTimes, now: Date): Delay | null {
  if (status === 'delivered') return null

  const kind = status === 'in_transit' ? 'customs' : 'destination'
  const expectedAt = kind === 'customs' ? times.expectedAtCustoms : times.expectedAtDestination
  const late = now.getTime() - new Date(expectedAt).getTime()

  if (late < DELAY_TOLERANCE_HOURS * HOUR) return null
  return { kind, hours: Math.floor(late / HOUR), expectedAt }
}