export type LoadStatus = 'in_transit' | 'customs' | 'delivered'

export type Place = {
  city: string
  country: string
}

export type NextStepKind = 'enter' | 'leave' | 'deliver'
export type NextStep = { kind: NextStepKind; place: string }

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
  nextStep?: NextStep | null // lo manda el servidor en la lista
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
export type ClosureReason = 'voided' | 'incident' | 'other'
export type LoadOutcome = 'delivered' | ClosureReason
export type LoadClosure = {
  reason: ClosureReason
  note: string     // qué pasó
  closedAt: string // la pone el servidor
  closedBy: string
}
export type StatusFilter = LoadStatus | 'all'

// Un atraso: el camión (o la CRT) debería haber llegado y no llegó.
export type DelayKind = 'customs' | 'destination' // no llegó a la aduana / no llegó a destino
export type Delay = {
  kind: DelayKind
  hours: number // cuántas horas pasaron desde que tenía que llegar
  expectedAt: string // fecha ISO en que tenía que llegar
  place?: string // a qué aduana no llegó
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
  incoterm: 'FOB' | 'CIF' | 'DAP' | 'FCA'
  issuedAt: string // fecha ISO
  delay: Delay | null // lo calcula el servidor cada vez que lo pedís
}

export type Truck = {
  plate: string
  trailerPlate: string
  driver: string
  driverId: string
}

// El MIC completo: lo que muestra "Ver operación".
export type LoadDetail = Load & InternalInfo & {
  carrier: Party // transportista
  truck: Truck
  departedAt: string // fecha ISO
  customsStops: CustomsStop[] // el recorrido por aduanas, en orden
  expectedAtDestination: string // fecha ISO en que debería llegar a destino
  deliveredAt: string | null // la hora en que se marcó como entregada
  delay: Delay | null
  waybills: Waybill[]
  closure: LoadClosure | null // null = no se cerró a mano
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

export type CustomsStop = {
  id: string
  office: string // 'Aduana de Uruguaiana'
  country: string // 'Brasil'
  expectedAt: string // fecha ISO en que debería llegar
  enteredAt: string | null // ingreso: null si todavía no llegó
  leftAt: string | null // egreso: null si no llegó o si sigue adentro
}
​
export type CustomsMove = 'in' | 'out' // registrar ingreso / egreso
