import type { CustomsStop, Load, LoadDetail, LoadStatus, Party, Truck, Waybill } from '../types'
import { demoMicFiles, demoWaybillFiles } from './demoFiles'

// Datos de prueba para la vista de cada MIC. Cuando exista el backend, todo esto lo manda
// GET /loads/:id y este archivo se borra.

// Los transportistas son empresas que también están en Empresas: por eso tienen `companyId`.
const CARRIERS: Party[] = [
  {
    companyId: '10',
    name: 'Transportes Andinos S.A.',
    taxId: '30-71234567-8',
    address: 'Av. Acceso Este 2450',
    city: 'Mendoza',
    country: 'Argentina',
  },
  {
    companyId: '30',
    name: 'Logística Cordillera S.A.',
    taxId: '76.111.222-3',
    address: 'Camino Internacional 1200',
    city: 'Los Andes',
    country: 'Chile',
  },
  {
    companyId: '50',
    name: 'Expreso Pampa Norte',
    taxId: '30-68887776-6',
    address: 'Ruta 33 km 4',
    city: 'Rosario',
    country: 'Argentina',
  },
  {
    companyId: '110',
    name: 'Cargas Rápidas Ltda.',
    taxId: '76.123.456-9',
    address: 'Av. Américo Vespucio 3100',
    city: 'Santiago',
    country: 'Chile',
  },
]

// Remitente: la empresa del MIC (la que ves en la tarjeta).
const SENDERS: Record<string, { party: Party; goods: string[] }> = {
  'Andes Trading S.A.': {
    party: {
      name: 'Andes Trading S.A.',
      taxId: '96.543.210-K',
      address: 'Av. Apoquindo 4500',
      city: 'Santiago',
      country: 'Chile',
    },
    goods: ['Cátodos de cobre', 'Harina de pescado', 'Celulosa blanqueada'],
  },
  'Patagonia Export SRL': {
    party: {
      name: 'Patagonia Export SRL',
      taxId: '30-70987654-1',
      address: 'Ruta 22 km 1220',
      city: 'Neuquén',
      country: 'Argentina',
    },
    goods: ['Manzanas frescas', 'Peras frescas'],
  },
  'Cuyo Logística S.A.': {
    party: {
      name: 'Cuyo Logística S.A.',
      taxId: '30-71555444-2',
      address: 'Calle Mendoza 850 Sur',
      city: 'San Juan',
      country: 'Argentina',
    },
    goods: ['Uva de mesa', 'Pasas de uva', 'Aceite de oliva'],
  },
  'Granos del Litoral S.A.': {
    party: {
      name: 'Granos del Litoral S.A.',
      taxId: '30-71888999-0',
      address: 'Av. Circunvalación 5200',
      city: 'Rosario',
      country: 'Argentina',
    },
    goods: ['Trigo pan', 'Harina de trigo', 'Poroto de soja'],
  },
}

// Destinatario: depende de a qué ciudad va el camión.
const RECEIVERS: Record<string, Party> = {
  Mendoza: {
    name: 'Distribuidora Mendocina S.A.',
    taxId: '30-70222333-4',
    address: 'Carril Rodríguez Peña 2100',
    city: 'Mendoza',
    country: 'Argentina',
  },
  Valparaíso: {
    name: 'Importadora del Pacífico Ltda.',
    taxId: '77.432.100-5',
    address: 'Av. Brasil 1550',
    city: 'Valparaíso',
    country: 'Chile',
  },
  'La Serena': {
    name: 'Comercial Elqui SpA',
    taxId: '76.890.123-7',
    address: 'Av. Francisco de Aguirre 300',
    city: 'La Serena',
    country: 'Chile',
  },
  'Porto Alegre': {
    name: 'Moinhos Gaúchos Ltda.',
    taxId: '12.345.678/0001-90',
    address: 'Av. Farrapos 3400',
    city: 'Porto Alegre',
    country: 'Brasil',
  },
}

const DRIVERS = ['Carlos Gómez', 'Juan Pablo Rojas', 'Miguel Herrera', 'Luis Fernández']
const INCOTERMS: Waybill['incoterm'][] = ['FOB', 'CIF', 'DAP', 'FCA']

function unknownParty(name: string, city: string, country: string): Party {
  return { name, taxId: '—', address: '—', city, country }
}

const HOUR = 60 * 60 * 1000
// Los datos se arman cuando abrís la app, así siempre hay viajes recientes: unos en hora y otros atrasados.
const NOW = Date.now()

function hoursAgo(hours: number) {
  return new Date(NOW - hours * HOUR).toISOString()
}

function hoursAfter(iso: string, hours: number) {
  return new Date(new Date(iso).getTime() + hours * HOUR).toISOString()
}

// Cada paso fronterizo tiene una aduana de cada lado. Primero el camión sale por la aduana
// de su país y, unas horas después, entra por la del otro (la brasilera, la chilena…).
const BORDERS: Record<string, { offices: Record<string, string>; customs: number; destination: number }> = {
  'Paso Los Libertadores': {
    offices: { Argentina: 'Aduana Los Horcones', Chile: 'Aduana Los Andes' },
    customs: 5,
    destination: 10,
  },
  Uspallata: { offices: { Argentina: 'Aduana de Uspallata', Chile: 'Aduana Los Andes' }, customs: 4, destination: 9 },
  'Complejo Pino Hachado': {
    offices: { Argentina: 'Aduana Pino Hachado', Chile: 'Aduana Liucura' },
    customs: 6,
    destination: 14,
  },
  'Paso Agua Negra': {
    offices: { Argentina: 'Aduana Agua Negra', Chile: 'Aduana Juntas del Toro' },
    customs: 7,
    destination: 15,
  },
  'Paso de los Libres – Uruguaiana': {
    offices: { Argentina: 'Aduana de Paso de los Libres', Brasil: 'Aduana de Uruguaiana' },
    customs: 8,
    destination: 18,
  },
}
const BORDER_CROSSING_HOURS = 2 // de una aduana a la otra

// Arma las aduanas del viaje y las llena como si el chofer hubiera ido avisando:
// las que ya pasó tienen ingreso y egreso; en la que está, sólo ingreso.
// `stuck` = el camión se quedó antes de llegar a esa aduana (para tener atrasados en el demo).
function buildCustomsStops(load: Load, departedAt: string, n: number, stuck: number | null): CustomsStop[] {
  const border = BORDERS[load.location] ?? { offices: {}, customs: 6, destination: 12 }
  const done = load.status === 'delivered' // entregada: pasó por todas
  const now = Date.now()
  let blocked = false // cuando el camión no pasó una aduana, las que siguen quedan vacías

  return [load.origin.country, load.destination.country].map((country, i) => {
    const expectedAt = hoursAfter(departedAt, border.customs + i * BORDER_CROSSING_HOURS)
    const empty: CustomsStop = {
      id: `${load.id}-${i + 1}`,
      office: border.offices[country] ?? `Aduana de ${load.location}`,
      country,
      expectedAt,
      enteredAt: null,
      leftAt: null,
    }
    const enteredAt = hoursAfter(expectedAt, 0.25)
    const leftAt = hoursAfter(enteredAt, 0.75 + ((n + i) % 3) * 0.25)
    if (done) return { ...empty, enteredAt, leftAt }

    if (blocked || stuck === i || new Date(enteredAt).getTime() > now) {
      blocked = true
      return empty
    }
    if (new Date(leftAt).getTime() > now) {
      blocked = true
      return { ...empty, enteredAt } // está adentro
    }
    return { ...empty, enteredAt, leftAt }
  })
}

// El estado sale del recorrido: si está adentro de una aduana, "En aduana"; si no, "En tránsito".
function statusFrom(stops: CustomsStop[], status: LoadStatus): LoadStatus {
  if (status === 'delivered') return status
  return stops.some((stop) => stop.enteredAt && !stop.leftAt) ? 'customs' : 'in_transit'
}

function truckFor(n: number): Truck {
  return {
    plate: `AE ${String(100 + n * 7).slice(-3)} CD`,
    trailerPlate: `AB ${String(400 + n * 11).slice(-3)} TR`,
    driver: DRIVERS[n % DRIVERS.length],
    driverId: `DNI ${(28_123_456 + n * 104_729).toLocaleString('es-AR')}`,
  }
}

// Arma el MIC completo a partir de lo que ya muestra la lista.
export function buildLoadDetail(load: Load, n: number): LoadDetail {
  const sender = SENDERS[load.company]
  const senderParty = sender?.party ?? unknownParty(load.company, load.origin.city, load.origin.country)
  const goods = sender?.goods ?? ['Mercadería general']
  const receiver =
    RECEIVERS[load.destination.city] ??
    unknownParty('Destinatario sin cargar', load.destination.city, load.destination.country)
  const border = BORDERS[load.location] ?? { customs: 6, destination: 12 }
  // Casi todos salieron hace pocas horas (en hora). Uno de cada cinco, hace mucho: esos van a estar atrasados
  // (la mitad trabados antes de una aduana y la otra mitad sin llegar a destino).
  const late = n % 5 === 0
  const departedAt =
    load.status === 'delivered'
      ? hoursAgo(border.destination + 2 + (n % 6))
      : hoursAgo(late ? 18 + (n % 9) : 1 + ((n * 3) % 8))
  const customsStops = buildCustomsStops(load, departedAt, n, late && n % 10 !== 0 ? Math.floor(n / 10) % 2 : null)
  const status = statusFrom(customsStops, load.status)

  const waybills: Waybill[] = load.crts.map((number, i) => ({
    number,
    status,
    sender: senderParty,
    receiver,
    goods: goods[i % goods.length],
    packages: 120 + (((n + i) * 37) % 400),
    weightKg: 4_000 + (((n + i) * 1_310) % 9_000),
    valueUsd: 18_000 + (((n + i) * 7_450) % 60_000),
    incoterm: INCOTERMS[(n + i) % INCOTERMS.length],
    issuedAt: departedAt,
    delay: null, // lo calcula el servicio
    internalNote: '',
    attachments: demoWaybillFiles(load.mic, number, goods[i % goods.length], departedAt),
  }))

  const truck = truckFor(n)

   return {
    ...load,
    status,
    carrier: CARRIERS[n % CARRIERS.length],
    truck,
    internalNote:
      n % 4 === 1 ? 'El chofer avisó por WhatsApp que hay demora en el paso por nieve. Volver a llamar a las 10.' : '',
    attachments: demoMicFiles(load.mic, truck.plate, n, departedAt),
    departedAt,
    customsStops,
    expectedAtDestination: hoursAfter(departedAt, border.destination),
    deliveredAt: status === 'delivered' ? hoursAfter(departedAt, border.destination + 0.5) : null,
    delay: null, // lo calcula el servicio
    waybills,
    closure: null, // lo calcula el servicio
  }
}