import type { ClosureReason, DelayKind, Incoterm, LoadOutcome, LoadStatus, NextStepKind } from './types'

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

// Cuántos días sigue a la vista una carga entregada en Mis cargas. Después, sólo está en el Historial.
export const DELIVERED_VISIBLE_DAYS = 30

export const OUTCOME_LABELS: Record<LoadOutcome, string> = {
  delivered: 'Entregada',
  voided: 'Anulada',
  incident: 'Incidente',
  other: 'Otro motivo',
}

// Los checkboxes para filtrar el Historial: en plural, en el orden en que se muestran.
export const OUTCOME_FILTERS: Record<LoadOutcome, string> = {
  delivered: 'Entregados',
  incident: 'Incidentes',
  other: 'Otro motivo',
  voided: 'Eliminados',
}

// Las tres formas de cerrar un viaje a mano, con lo que se muestra en "Finalizar".
export const CLOSURE_REASONS: Record<ClosureReason, { label: string; description: string; adminOnly: boolean }> = {
  voided: {
    label: 'Anular: se cargó mal',
    description: 'El viaje no existió así. Sale de las listas y no se cobra.',
    adminOnly: true, // como Borrar en Empresas
  },
  incident: {
    label: 'Incidente',
    description: 'El camión no pudo terminar: choque, robo, rotura, mercadería retenida.',
    adminOnly: false,
  },
  other: {
    label: 'Otro motivo',
    description: 'Cualquier otra razón. Contá cuál en la nota.',
    adminOnly: false,
  },
}
export const CLOSURE_REASON_LIST = Object.keys(CLOSURE_REASONS) as ClosureReason[]

// Qué viajes se le cobran al transportista. Es una regla de negocio: si cambia, se cambia acá (y en el backend).
export const BILLABLE: Record<LoadOutcome, boolean> = {
  delivered: true,
  voided: false, // se cargó mal: nunca pasó
  incident: true, // el trabajo de aduana se hizo igual
  other: true,
}

export const INCOTERMS: Incoterm[] = ['FOB', 'CIF', 'DAP', 'FCA']