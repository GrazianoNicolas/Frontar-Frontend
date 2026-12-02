import { formatCuit, type Company } from '@/features/company'
import type { Incoterm, NewLoad, Party } from '../types'
import { toDateTimeInput } from './dateRange'

// ---- El borrador del formulario ----
// Todo es texto (así lo dan los <input>), y las empresas van por id. Recién al guardar
// se pasa a NewLoad, con números, fechas ISO y las empresas completas.

export type StopDraft = { key: string; office: string; country: string; expectedAt: string }
export type WaybillDraft = {
  key: string
  number: string
  goods: string
  packages: string
  weightKg: string
  valueUsd: string
  incoterm: Incoterm
  files: File[] // se suben después de crear la CRT
}

export type NewLoadDraft = {
  mic: string
  location: string
  departedAt: string
  expectedAtDestination: string
  originCity: string
  originCountry: string
  destinationCity: string
  destinationCountry: string
  carrierId: string | null
  senderId: string | null
  receiverId: string | null
  plate: string
  trailerPlate: string
  driver: string
  driverId: string
  files: File[] // los del MIC: fotos del camión, el MIC escaneado…
  stops: StopDraft[]
  waybills: WaybillDraft[]
}

// Las dos listas que crecen y se achican, y "un elemento de la lista L".
export type DraftList = 'stops' | 'waybills'
export type DraftItem<L extends DraftList> = NewLoadDraft[L][number]
// Los campos sueltos: todo menos las listas.
export type DraftFields = Omit<NewLoadDraft, DraftList>

// Los errores van por "ruta": 'mic', 'stops.<key>.office', 'waybills.<key>.number'.
// Usamos la key del elemento y no su posición: si borrás la aduana 1, el error de la 2 no se corre.
export type FormErrors = Partial<Record<string, string>>

// Un elemento nuevo para cada lista. Un "mapped type": una función por cada nombre de lista.
export const NEW_ITEM: { [L in DraftList]: () => DraftItem<L> } = {
  stops: () => ({ key: crypto.randomUUID(), office: '', country: '', expectedAt: '' }),
  waybills: () => ({
    key: crypto.randomUUID(),
    number: '',
    goods: '',
    packages: '',
    weightKg: '',
    valueUsd: '',
    incoterm: 'FOB',
    files: [],
  }),
}

export function emptyDraft(): NewLoadDraft {
  return {
    mic: '',
    location: '',
    departedAt: toDateTimeInput(new Date()),
    expectedAtDestination: '',
    originCity: '',
    originCountry: 'Argentina',
    destinationCity: '',
    destinationCountry: '',
    carrierId: null,
    senderId: null,
    receiverId: null,
    plate: '',
    trailerPlate: '',
    driver: '',
    driverId: '',
    files: [],
    stops: [NEW_ITEM.stops()],
    waybills: [NEW_ITEM.waybills()],
  }
}

// ---- Validar ----

const REQUIRED = 'Completá este dato.'

export function validateNewLoad(draft: NewLoadDraft): FormErrors {
  const errors: FormErrors = {}
  const required: (keyof DraftFields)[] = [
    'mic',
    'location',
    'departedAt',
    'expectedAtDestination',
    'originCity',
    'originCountry',
    'destinationCity',
    'destinationCountry',
    'plate',
    'driver',
  ]
  for (const field of required) {
    if (!String(draft[field] ?? '').trim()) errors[field] = REQUIRED
  }
  if (!draft.carrierId) errors.carrierId = 'Elegí el transportista.'
  if (!draft.senderId) errors.senderId = 'Elegí el remitente.'
  if (!draft.receiverId) errors.receiverId = 'Elegí el destinatario.'
  if (draft.departedAt && draft.expectedAtDestination && draft.expectedAtDestination <= draft.departedAt) {
    errors.expectedAtDestination = 'Tiene que ser después de la salida.'
  }

  if (draft.stops.length === 0) errors.stops = 'Un viaje internacional pasa por al menos una aduana.'
  for (const stop of draft.stops) {
    if (!stop.office.trim()) errors[`stops.${stop.key}.office`] = REQUIRED
    if (!stop.country.trim()) errors[`stops.${stop.key}.country`] = REQUIRED
    if (!stop.expectedAt) errors[`stops.${stop.key}.expectedAt`] = REQUIRED
  }

  if (draft.waybills.length === 0) errors.waybills = 'Cargá al menos una CRT.'
  const seen = new Set<string>()
  for (const w of draft.waybills) {
    const number = w.number.trim().toUpperCase()
    if (!number) errors[`waybills.${w.key}.number`] = REQUIRED
    else if (seen.has(number)) errors[`waybills.${w.key}.number`] = 'Esta CRT ya está en el MIC.'
    seen.add(number)
    if (!w.goods.trim()) errors[`waybills.${w.key}.goods`] = REQUIRED
    if (!(Number(w.packages) > 0)) errors[`waybills.${w.key}.packages`] = 'Tiene que ser más de 0.'
    if (!(Number(w.weightKg) > 0)) errors[`waybills.${w.key}.weightKg`] = 'Tiene que ser más de 0.'
    if (w.valueUsd === '' || Number(w.valueUsd) < 0)
      errors[`waybills.${w.key}.valueUsd`] = 'Poné el valor (puede ser 0).'
  }
  return errors
}

// ---- Pasar el borrador a lo que se manda ----

function toParty(company: Company): Party {
  return {
    companyId: company.id,
    name: company.name,
    taxId: formatCuit(company.cuit),
    address: '—', // Empresas todavía no guarda la dirección
    city: company.city,
    country: company.country,
  }
}

// Sólo se llama con un borrador que pasó validateNewLoad, por eso los ! y los Number() son seguros.
export function toNewLoad(draft: NewLoadDraft, companies: Company[]): NewLoad {
  const find = (id: string | null) => {
    const company = companies.find((c) => c.id === id)
    if (!company) throw new Error('Esa empresa ya no está en la lista. Elegila de nuevo.')
    return toParty(company)
  }
  const iso = (local: string) => new Date(local).toISOString() // '2026-12-01T14:30' (tu hora) → ISO

  return {
    mic: draft.mic.trim().toUpperCase(),
    location: draft.location.trim(),
    origin: { city: draft.originCity.trim(), country: draft.originCountry.trim() },
    destination: { city: draft.destinationCity.trim(), country: draft.destinationCountry.trim() },
    departedAt: iso(draft.departedAt),
    expectedAtDestination: iso(draft.expectedAtDestination),
    carrier: find(draft.carrierId),
    sender: find(draft.senderId),
    receiver: find(draft.receiverId),
    truck: {
      plate: draft.plate.trim().toUpperCase(),
      trailerPlate: draft.trailerPlate.trim().toUpperCase(),
      driver: draft.driver.trim(),
      driverId: draft.driverId.trim(),
    },
    customsStops: draft.stops.map(({ office, country, expectedAt }) => ({
      office: office.trim(),
      country: country.trim(),
      expectedAt: iso(expectedAt),
    })),
    waybills: draft.waybills.map((w) => ({
      number: w.number.trim().toUpperCase(),
      goods: w.goods.trim(),
      packages: Number(w.packages),
      weightKg: Number(w.weightKg),
      valueUsd: Number(w.valueUsd),
      incoterm: w.incoterm,
    })),
  }
}