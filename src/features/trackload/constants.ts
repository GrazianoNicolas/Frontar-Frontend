import type { DelayKind, LoadStatus, NextStepKind } from './types'

export const STATUS_LABELS: Record<LoadStatus, string> = {
  in_transit: 'En tránsito',
  customs: 'En aduana',
  delivered: 'Entregada',
}

// El orden en que se muestran (filtros, menú "Cambiar estado"…).
export const LOAD_STATUSES = Object.keys(STATUS_LABELS) as LoadStatus[]

// Cuántas horas de margen damos antes de marcar un viaje como atrasado.
export const DELAY_TOLERANCE_HOURS = 2
// A partir de cuántas horas de atraso se pinta en rojo (antes, en naranja).
export const SEVERE_DELAY_HOURS = 12

export const DELAY_LABELS: Record<DelayKind, string> = {
  customs: 'No llegó a la aduana',
  destination: 'No llegó a destino',
}
// Lo que dice el próximo paso: "Ingreso a Aduana Los Horcones", "Entrega en Mendoza".
export const NEXT_STEP_LABELS: Record<NextStepKind, string> = {
  enter: 'Ingreso a',
  leave: 'Egreso de',
  deliver: 'Entrega en',
}