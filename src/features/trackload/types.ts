export type LoadStatus = 'in_transit' | 'customs' | 'delivered'

export type Place = {
  city: string
  country: string
}

export type Load = {
  id: string
  mic: string
  company: string
  origin: Place
  destination: Place
  location: string
  status: LoadStatus
  crts: string[]
  products: number
  nextStep?: NextStep | null // lo manda el servidor en la lista: qué toca cuando tocás "Siguiente" (null = entregada)
}

// El próximo paso del viaje. Nadie elige el estado: se avanza de a un paso y la hora se guarda sola.
export type NextStepKind = 'enter' | 'leave' | 'deliver' // entra a la aduana / sale de la aduana / llega a destino
export type NextStep = {
  kind: NextStepKind
  place: string // 'Aduana Los Horcones' o la ciudad de destino
}

export type LoadsView = 'cards' | 'rows'

export type LoadsParams = {
  page: number
  limit: number
  search?: string
  status?: LoadStatus
}

export type LoadsSummary = Record<LoadStatus, number> & {
  all: number
  waybills: number
}

export type LoadsPage = {
  items: Load[]
  total: number
  summary: LoadsSummary
}

export type StatusFilter = LoadStatus | 'all'

// Un atraso: el camión (o la CRT) debería haber llegado y no llegó.
export type DelayKind = 'customs' | 'destination' // no llegó a la aduana / no llegó a destino
export type Delay = {
  kind: DelayKind
  hours: number // cuántas horas pasaron desde que tenía que llegar
  expectedAt: string // fecha ISO en que tenía que llegar
  place?: string // a qué aduana no llegó (si es de aduana)
}

// Un archivo adjunto: foto del precinto, el MIC escaneado, la factura…
export type Attachment = {
  id: string
  name: string
  kind: 'image' | 'pdf'
  url: string // en el demo es un data URL; con el backend, la dirección del archivo
  sizeKb: number
  uploadedAt: string // fecha ISO
}

// Lo que comparten el MIC y cada CRT: una nota de uso interno y sus archivos.
export type InternalInfo = {
  internalNote: string // sólo la ve el equipo, nunca el cliente
  attachments: Attachment[]
}

// Una empresa tal como viene en el MIC o en el CRT.
// `companyId` sólo está si la empresa también está cargada en Empresas (para poder ir a verla).
export type Party = {
  companyId?: string
  name: string
  taxId: string // CUIT en Argentina, RUT en Chile
  address: string
  city: string
  country: string
}

export type Incoterm = 'FOB' | 'CIF' | 'DAP' | 'FCA'

// CRT: carta de porte. Una por cada envío que viaja en el camión.
export type Waybill = InternalInfo & {
  number: string
  status: LoadStatus
  sender: Party // remitente: la empresa que envía
  receiver: Party // destinatario: la empresa que recibe
  goods: string
  packages: number
  weightKg: number
  valueUsd: number
  incoterm: Incoterm
  issuedAt: string // fecha ISO
  delay: Delay | null // lo calcula el servidor cada vez que lo pedís
}

export type Truck = {
  plate: string
  trailerPlate: string
  driver: string
  driverId: string
}

// Una aduana por la que pasa el camión. El MIC las trae en orden: primero la argentina,
// después la brasilera (o la chilena, o la que sea), y recién ahí sigue a destino.
export type CustomsStop = {
  id: string
  office: string // 'Aduana de Uruguaiana'
  country: string // 'Brasil'
  expectedAt: string // fecha ISO en que debería llegar
  enteredAt: string | null // ingreso: null si todavía no llegó
  leftAt: string | null // egreso: null si no llegó o si sigue adentro
}

// El MIC completo: lo que muestra "Ver operación".
export type LoadDetail = Load &
  InternalInfo & {
    carrier: Party // transportista
    truck: Truck
    departedAt: string // fecha ISO
    customsStops: CustomsStop[] // el recorrido por aduanas, en orden
    expectedAtDestination: string // fecha ISO en que debería llegar a destino
    deliveredAt: string | null // la hora en que se marcó como entregada
    closure: LoadClosure | null // null = no se cerró a mano (sigue en viaje, o se entregó normal)
    delay: Delay | null
    waybills: Waybill[]
  }

// Una tarjeta del tablero del Inicio: el MIC y, si está atrasado, qué CRT y por qué.
export type BoardItem = {
  load: Load
  sender: string
  delay: Delay | null
  delayedWaybills: string[]
  internalNote: string
}

export type LoadsBoard = {
  delayed: BoardItem[] // la columna de error
  byStatus: Record<LoadStatus, BoardItem[]> // el resto, cada uno en su estado
}

// ---- Cómo termina un viaje ----

// Un viaje termina de una de cuatro formas. 'delivered' es la normal y la hace "Siguiente".
// Las otras tres las elige una persona con "Finalizar", y siempre con una nota de qué pasó.
export type ClosureReason = 'voided' | 'incident' | 'other' // anulada (mal cargada) / incidente (choque, robo…) / otro motivo
export type LoadOutcome = 'delivered' | ClosureReason

export type LoadClosure = {
  reason: ClosureReason
  note: string // qué pasó: "Chocó en la ruta 7, km 1040. El seguro se hace cargo."
  closedAt: string // fecha ISO: la pone el servidor
  closedBy: string // quién lo cerró
}

// Lo que se manda al tocar "Finalizar" (la hora y el usuario los pone el servidor).
export type CloseLoadInput = Pick<LoadClosure, 'reason' | 'note'>

// ---- Historial ----

// Una fila del historial: un viaje cerrado, con lo que hace falta para cobrarlo.
export type HistoryItem = {
  id: string
  mic: string
  crts: string[]
  carrier: Party // a quién se le cobra
  sender: string
  receiver: string
  origin: Place
  destination: Place
  departedAt: string
  closedAt: string // entregada o finalizada
  outcome: LoadOutcome
  note: string // el motivo, si se cerró a mano
  closedBy: string
  billable: boolean
  packages: number // sumando todas las CRT
  weightKg: number
  valueUsd: number
}

// "Desde" y "hasta" como los da un <input type="date">: '2026-11-01'. Los dos incluidos.
export type DateRange = {
  from: string
  to: string
}

// ---- Nueva carga ----

// Lo que se manda para crear un MIC con sus CRT. El id, el estado y los tiempos los pone el servidor.
// Las empresas van enteras para el demo; con el backend alcanza con mandar el companyId de cada una.
export type NewLoad = {
  mic: string
  location: string
  origin: Place
  destination: Place
  departedAt: string
  expectedAtDestination: string
  carrier: Party
  sender: Party
  receiver: Party
  truck: Truck
  customsStops: Pick<CustomsStop, 'office' | 'country' | 'expectedAt'>[]
  waybills: Pick<Waybill, 'number' | 'goods' | 'packages' | 'weightKg' | 'valueUsd' | 'incoterm'>[]
}
