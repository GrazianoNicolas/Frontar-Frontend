import type { User } from '@/features/auth'
import { CLOSURE_REASONS, LOAD_STATUSES } from '../constants'
import type {
  Attachment,
  BoardItem,
  CloseLoadInput,
  DateRange,
  HistoryItem,
  InternalInfo,
  Load,
  LoadDetail,
  LoadStatus,
  LoadsBoard,
  LoadsPage,
  LoadsParams,
  LoadsSummary,
  NewLoad,
  Waybill,
} from '../types'
import { getDelay, nextStop } from '../utils/delay'
import { fileProblem } from '../utils/files'
import { getClosedAt, getOutcome, isActiveLoad, isBillable, isInRange } from '../utils/lifecycle'
import { getNextStep } from '../utils/progress'
import { DEMO_COMPANY_LOADS } from './demoCompanyLoads'
import { DEMO_HISTORY } from './demoHistory'
import { buildLoadDetail } from './demoLoadDetails'
import { DEMO_LOADS } from './demoLoads'

// v6: desde que un viaje se puede cerrar (closure) y hay viajes viejos para el Historial.
const STORAGE_KEY = 'frontar:loads:v6'

// 30 fake loads, built from the sample ones.
const MY_LOADS: Load[] = Array.from({ length: 30 }, (_, i) => {
  const base = DEMO_LOADS[i % DEMO_LOADS.length]
  return { ...base, id: String(i + 1), mic: `MIC-${1235 + i}` }
})
const COMPANY_LOADS = Object.values(DEMO_COMPANY_LOADS).flat()

// Las de la ficha de cada empresa son sólo de muestra: no van en Mis cargas ni en el Historial.
// Todo lo demás (las 30 de prueba, las del historial y las que crees) es tuyo.
const COMPANY_ONLY_IDS = new Set(COMPANY_LOADS.map((load) => load.id))
const isMine = (load: Load) => !COMPANY_ONLY_IDS.has(load.id)

// En la API real hay una sola tabla de cargas. Acá juntamos las listas de prueba
// (Mis cargas, las de cada empresa y las viejas) para que "Ver operación" funcione desde todas.
const DEMO_DETAILS: LoadDetail[] = [...[...MY_LOADS, ...COMPANY_LOADS].map(buildLoadDetail), ...DEMO_HISTORY]

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Como en Empresas: lo guardamos en el navegador para que los cambios de estado no se pierdan al recargar.
function readStored(): LoadDetail[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as LoadDetail[]
  } catch {
    // Si lo guardado está roto, volvemos a los datos de prueba.
  }
  return DEMO_DETAILS
}

// El atraso no se guarda: depende de la hora, así que el "servidor" lo calcula en cada pedido.
// Un viaje finalizado a mano no se atrasa más: ya terminó.
function withDelays(load: LoadDetail, now: Date): LoadDetail {
  if (load.closure) return load
  return {
    ...load,
    delay: getDelay(load.status, load, now),
    waybills: load.waybills.map((waybill) => ({ ...waybill, delay: getDelay(waybill.status, load, now) })),
  }
}

function readAll(): LoadDetail[] {
  const now = new Date()
  return readStored().map((load) => withDelays(load, now))
}

function writeAll(loads: LoadDetail[]) {
  // Guardamos sin el atraso: es un dato calculado.
  const clean = loads.map((load) => ({
    ...load,
    delay: null,
    waybills: load.waybills.map((waybill) => ({ ...waybill, delay: null })),
  }))
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clean))
}

// La lista sólo necesita lo de la tarjeta (y cuál es el próximo paso): le sacamos el detalle, como haría el servidor.
function toListItem(load: LoadDetail): Load {
  const { id, mic, company, origin, destination, location, status, crts, products } = load
  return { id, mic, company, origin, destination, location, status, crts, products, nextStep: getNextStep(load) }
}

function matchesSearch(load: Load, text: string) {
  if (text === '') return true
  const fields = [load.mic, load.company, load.origin.city, load.destination.city, ...load.crts]
  return fields.some((field) => field.toLowerCase().includes(text))
}

function summarize(loads: Load[]): LoadsSummary {
  const byStatus = Object.fromEntries(
    LOAD_STATUSES.map((status) => [status, loads.filter((load) => load.status === status).length]),
  ) as Record<LoadStatus, number>
  return {
    ...byStatus,
    all: loads.length,
    waybills: loads.reduce((sum, load) => sum + load.crts.length, 0),
  }
}

// Las de Mis cargas: las que siguen en viaje y las entregadas hace menos de 30 días.
function readActive(): LoadDetail[] {
  const now = new Date()
  return readAll().filter((load) => isMine(load) && isActiveLoad(load, now))
}

// Simulates GET /api/loads?page=1&limit=12&search=...&status=...
export async function getLoads({ page, limit, search = '', status }: LoadsParams): Promise<LoadsPage> {
  await wait(500)
  const mine = readActive().map(toListItem)
  const text = search.trim().toLowerCase()
  const matches = mine
    .filter((load) => matchesSearch(load, text))
    .filter((load) => status === undefined || load.status === status)
  const start = (page - 1) * limit
  return {
    items: matches.slice(start, start + limit),
    total: matches.length,
    summary: summarize(mine),
  }
}

// Simulates GET /api/loads?company=:id
// Las cargas donde la empresa es origen, destino o transportista (como /shipping?company= de tu API).
export async function getCompanyLoads(companyId: string): Promise<Load[]> {
  await wait(500)
  const ids = new Set((DEMO_COMPANY_LOADS[companyId] ?? []).map((load) => load.id))
  return readAll()
    .filter((load) => ids.has(load.id))
    .map(toListItem)
}

// Simulates GET /api/loads/:id  (el MIC con sus CRT y las tres empresas)
export async function getLoad(id: string): Promise<LoadDetail> {
  await wait(400)
  const load = readAll().find((l) => l.id === id)
  if (!load) throw new Error('No encontramos esa carga.')
  return load
}

// Simulates GET /api/loads/board  (lo que muestra el Inicio)
// Las atrasadas van a su propia columna (la de error), ordenadas por las más atrasadas primero.
// Un MIC cuenta como atrasado si él o alguna de sus CRT lo está.
export async function getLoadsBoard(): Promise<LoadsBoard> {
  await wait(500)
  const items: BoardItem[] = readActive().map((load) => {
    const delayedWaybills = load.waybills.filter((w) => w.delay).map((w) => w.number)
    const delay = load.delay ?? load.waybills.find((w) => w.delay)?.delay ?? null
    return {
      load: toListItem(load),
      sender: load.waybills[0]?.sender.name ?? load.company,
      delay,
      delayedWaybills,
      internalNote: load.internalNote,
    }
  })

  const byStatus = Object.fromEntries(LOAD_STATUSES.map((status) => [status, [] as BoardItem[]])) as Record<
    LoadStatus,
    BoardItem[]
  >
  const delayed: BoardItem[] = []
  for (const item of items) {
    if (item.delay) delayed.push(item)
    else byStatus[item.load.status].push(item)
  }
  delayed.sort((a, b) => (b.delay?.hours ?? 0) - (a.delay?.hours ?? 0))
  return { delayed, byStatus }
}

// Simulates PATCH /api/loads/:id/waybills  { numbers, status }
// Cambia el estado de algunos CRT de un MIC. El MIC queda como estaba.
export async function setWaybillsStatus(loadId: string, numbers: string[], status: LoadStatus): Promise<LoadDetail> {
  await wait(500)
  const wanted = new Set(numbers)
  let updated: LoadDetail | undefined
  const loads = readAll().map((load) => {
    if (load.id !== loadId) return load
    if (load.closure) throw new Error(`El ${load.mic} ya se finalizó.`)
    const waybills: Waybill[] = load.waybills.map((w) => (wanted.has(w.number) ? { ...w, status } : w))
    updated = { ...load, waybills }
    return updated
  })
  if (!updated) throw new Error('No encontramos esa carga.')
  writeAll(loads)
  return withDelays(updated, new Date())
}

// ---- Nota interna y archivos: sirven igual para el MIC (waybill = null) y para una CRT ----

// Busca el MIC (y, si pedís, una de sus CRT), le aplica el cambio, guarda y devuelve el MIC actualizado.
function updateInfo(
  loadId: string,
  waybill: string | null,
  change: (info: InternalInfo) => Partial<InternalInfo>,
): LoadDetail {
  let updated: LoadDetail | undefined
  const loads = readStored().map((load) => {
    if (load.id !== loadId) return load
    updated =
      waybill === null
        ? { ...load, ...change(load) }
        : { ...load, waybills: load.waybills.map((w) => (w.number === waybill ? { ...w, ...change(w) } : w)) }
    return updated
  })
  if (!updated) throw new Error('No encontramos esa carga.')
  try {
    writeAll(loads)
  } catch {
    // En el demo todo se guarda en el navegador, que tiene poco lugar. Con el backend esto no pasa.
    throw new Error('No hay más lugar en el navegador para guardar archivos. Borrá alguno.')
  }
  return withDelays(updated, new Date())
}

// Simulates PATCH /api/loads/:id  { internalNote }   o   PATCH /api/loads/:id/waybills/:number  { internalNote }
export async function saveInternalNote(loadId: string, waybill: string | null, note: string): Promise<LoadDetail> {
  await wait(400)
  return updateInfo(loadId, waybill, () => ({ internalNote: note.trim() }))
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'))
    reader.readAsDataURL(file)
  })
}

// Simulates POST /api/loads/:id/files   (multipart/form-data, con el archivo)
export async function addAttachment(loadId: string, waybill: string | null, file: File): Promise<LoadDetail> {
  const problem = fileProblem(file) // la misma regla que usa el formulario
  if (problem) throw new Error(problem)
  const isPdf = file.type === 'application/pdf'
  const sizeKb = Math.ceil(file.size / 1024)

  const attachment: Attachment = {
    id: crypto.randomUUID(),
    name: file.name,
    kind: isPdf ? 'pdf' : 'image',
    url: await readAsDataUrl(file),
    sizeKb,
    uploadedAt: new Date().toISOString(),
  }
  await wait(400)
  return updateInfo(loadId, waybill, (info) => ({ attachments: [...info.attachments, attachment] }))
}

// Simulates DELETE /api/loads/:id/files/:fileId
export async function removeAttachment(loadId: string, waybill: string | null, fileId: string): Promise<LoadDetail> {
  await wait(300)
  return updateInfo(loadId, waybill, (info) => ({ attachments: info.attachments.filter((a) => a.id !== fileId) }))
}

// ---- Avanzar el viaje ----

// El viaje con el próximo paso hecho, a la hora `now`. Función pura: no guarda nada.
function applyNextStep(load: LoadDetail, now: string): LoadDetail {
  if (load.status === 'delivered') throw new Error(`El ${load.mic} ya está entregado.`)
  if (load.closure) throw new Error(`El ${load.mic} ya se finalizó.`)

  const stop = nextStop(load.customsStops)
  if (!stop) {
    // Ya pasó todas las aduanas: lo que sigue es la entrega.
    return {
      ...load,
      status: 'delivered',
      deliveredAt: now,
      waybills: load.waybills.map((w) => ({ ...w, status: 'delivered' })),
    }
  }

  // Si no entró, se registra el ingreso y pasa a "En aduana"; si ya estaba adentro, el egreso y vuelve a "En tránsito".
  const entering = stop.enteredAt === null
  const status = entering ? 'customs' : 'in_transit'
  return {
    ...load,
    status,
    customsStops: load.customsStops.map((s) =>
      s.id === stop.id ? { ...s, ...(entering ? { enteredAt: now } : { leftAt: now }) } : s,
    ),
    waybills: load.waybills.map((w) => (w.status === 'delivered' ? w : { ...w, status })),
  }
}

// Simulates POST /api/loads/advance  { ids }
// "Siguiente": cada MIC avanza a su próximo paso y se guarda la hora (la pone el servidor, no la pantalla).
export async function advanceLoads(ids: string[]): Promise<void> {
  await wait(400)
  const wanted = new Set(ids)
  const now = new Date().toISOString()
  writeAll(
    readStored().map((load) =>
      wanted.has(load.id) && load.status !== 'delivered' && !load.closure ? applyNextStep(load, now) : load,
    ),
  )
}

// Simulates POST /api/loads/:id/advance  (lo mismo, para un MIC, y devuelve el MIC actualizado)
export async function advanceLoad(loadId: string): Promise<LoadDetail> {
  await wait(400)
  let updated: LoadDetail | undefined
  const loads = readStored().map((load) => {
    if (load.id !== loadId) return load
    updated = applyNextStep(load, new Date().toISOString())
    return updated
  })
  if (!updated) throw new Error('No encontramos esa carga.')
  writeAll(loads)
  return withDelays(updated, new Date())
}

// ---- Cerrar un viaje a mano ----

// Simulates POST /api/loads/:id/close  { reason, note }
// Para cuando el viaje no termina con la entrega: se cargó mal, chocó, se canceló…
// No se borra nada: el MIC queda con su motivo y pasa al Historial.
export async function closeLoad(user: User, loadId: string, { reason, note }: CloseLoadInput): Promise<LoadDetail> {
  await wait(400)
  if (CLOSURE_REASONS[reason].adminOnly && user.role !== 'admin') throw new Error('Sólo un administrador puede anular.')
  if (note.trim().length < 5) throw new Error('Contá qué pasó (al menos 5 letras).')

  let updated: LoadDetail | undefined
  const loads = readStored().map((load) => {
    if (load.id !== loadId) return load
    if (load.status === 'delivered') throw new Error(`El ${load.mic} ya está entregado.`)
    if (load.closure) throw new Error(`El ${load.mic} ya se finalizó.`)
    updated = {
      ...load,
      closure: { reason, note: note.trim(), closedAt: new Date().toISOString(), closedBy: user.name },
    }
    return updated
  })
  if (!updated) throw new Error('No encontramos esa carga.')
  writeAll(loads)
  return withDelays(updated, new Date())
}

// ---- Historial ----

function toHistoryItem(load: LoadDetail): HistoryItem | null {
  const outcome = getOutcome(load)
  const closedAt = getClosedAt(load)
  if (!outcome || !closedAt) return null // sigue en viaje: no es historia todavía

  const sum = (pick: (w: Waybill) => number) => load.waybills.reduce((total, w) => total + pick(w), 0)
  return {
    id: load.id,
    mic: load.mic,
    crts: load.crts,
    carrier: load.carrier,
    sender: load.waybills[0]?.sender.name ?? load.company,
    receiver: load.waybills[0]?.receiver.name ?? '—',
    origin: load.origin,
    destination: load.destination,
    departedAt: load.departedAt,
    closedAt,
    outcome,
    note: load.closure?.note ?? '',
    closedBy: load.closure?.closedBy ?? '',
    billable: isBillable(outcome),
    packages: sum((w) => w.packages),
    weightKg: sum((w) => w.weightKg),
    valueUsd: sum((w) => w.valueUsd),
  }
}

// Simulates GET /api/loads/history?from=2026-11-01&to=2026-11-30   (sólo admin)
// Todos los viajes terminados (entregados o cerrados a mano) cuya fecha de cierre cae en el rango,
// del más nuevo al más viejo. Sin paginar: para un mes son pocos, y el Excel los necesita todos.
export async function getLoadHistory(user: User, range: DateRange): Promise<HistoryItem[]> {
  await wait(500)
  if (user.role !== 'admin') throw new Error('No tenés permiso para ver el historial.')
  return readAll()
    .filter(isMine)
    .map(toHistoryItem)
    .filter((item): item is HistoryItem => item !== null && isInRange(item.closedAt, range))
    .sort((a, b) => b.closedAt.localeCompare(a.closedAt))
}

// ---- Nueva carga ----

// Simulates POST /api/loads  (devuelve 201 con el MIC creado, o 409 si el número ya existe)
export async function createLoad(input: NewLoad): Promise<LoadDetail> {
  await wait(600)
  const loads = readStored()
  const mic = input.mic.trim().toUpperCase()
  if (loads.some((load) => load.mic === mic)) throw new Error(`Ya existe el ${mic}. Fijate el número.`)

  const id = crypto.randomUUID()
  const issuedAt = new Date().toISOString()
  const load: LoadDetail = {
    id,
    mic,
    company: input.sender.name,
    origin: input.origin,
    destination: input.destination,
    location: input.location,
    status: 'in_transit',
    crts: input.waybills.map((w) => w.number),
    products: input.waybills.length,
    carrier: input.carrier,
    truck: input.truck,
    departedAt: input.departedAt,
    expectedAtDestination: input.expectedAtDestination,
    customsStops: input.customsStops.map((stop, i) => ({
      ...stop,
      id: `${id}-${i + 1}`,
      enteredAt: null,
      leftAt: null,
    })),
    deliveredAt: null,
    closure: null,
    delay: null,
    internalNote: '',
    attachments: [],
    waybills: input.waybills.map((w) => ({
      ...w,
      status: 'in_transit',
      sender: input.sender,
      receiver: input.receiver,
      issuedAt,
      delay: null,
      internalNote: '',
      attachments: [],
    })),
  }
  writeAll([load, ...loads])
  return withDelays(load, new Date())
}