import type { Load, LoadDetail, Party, Truck, Waybill } from '../types'
import { demoMicFiles, demoWaybillFiles } from './demoFiles'

// Datos de prueba para la vista de cada MIC. Cuando exista el backend, todo esto lo manda
// GET /loads/:id y este archivo se borra.

// Los transportistas son empresas que también están en Empresas: por eso tienen `companyId`.
const CARRIERS: Party[] = [
  { companyId: '10', name: 'Transportes Andinos S.A.', taxId: '30-71234567-8', address: 'Av. Acceso Este 2450', city: 'Mendoza', country: 'Argentina' },
  { companyId: '30', name: 'Logística Cordillera S.A.', taxId: '76.111.222-3', address: 'Camino Internacional 1200', city: 'Los Andes', country: 'Chile' },
  { companyId: '50', name: 'Expreso Pampa Norte', taxId: '30-68887776-6', address: 'Ruta 33 km 4', city: 'Rosario', country: 'Argentina' },
  { companyId: '110', name: 'Cargas Rápidas Ltda.', taxId: '76.123.456-9', address: 'Av. Américo Vespucio 3100', city: 'Santiago', country: 'Chile' },
]

// Remitente: la empresa del MIC (la que ves en la tarjeta).
const SENDERS: Record<string, { party: Party; goods: string[] }> = {
  'Andes Trading S.A.': {
    party: { name: 'Andes Trading S.A.', taxId: '96.543.210-K', address: 'Av. Apoquindo 4500', city: 'Santiago', country: 'Chile' },
    goods: ['Cátodos de cobre', 'Harina de pescado', 'Celulosa blanqueada'],
  },
  'Patagonia Export SRL': {
    party: { name: 'Patagonia Export SRL', taxId: '30-70987654-1', address: 'Ruta 22 km 1220', city: 'Neuquén', country: 'Argentina' },
    goods: ['Manzanas frescas', 'Peras frescas'],
  },
  'Cuyo Logística S.A.': {
    party: { name: 'Cuyo Logística S.A.', taxId: '30-71555444-2', address: 'Calle Mendoza 850 Sur', city: 'San Juan', country: 'Argentina' },
    goods: ['Uva de mesa', 'Pasas de uva', 'Aceite de oliva'],
  },
}

// Destinatario: depende de a qué ciudad va el camión.
const RECEIVERS: Record<string, Party> = {
  Mendoza: { name: 'Distribuidora Mendocina S.A.', taxId: '30-70222333-4', address: 'Carril Rodríguez Peña 2100', city: 'Mendoza', country: 'Argentina' },
  'Valparaíso': { name: 'Importadora del Pacífico Ltda.', taxId: '77.432.100-5', address: 'Av. Brasil 1550', city: 'Valparaíso', country: 'Chile' },
  'La Serena': { name: 'Comercial Elqui SpA', taxId: '76.890.123-7', address: 'Av. Francisco de Aguirre 300', city: 'La Serena', country: 'Chile' },
}

const CUSTOMS: Record<string, string> = {
  Santiago: 'Aduana Metropolitana',
  Mendoza: 'Aduana de Mendoza',
  'Neuquén': 'Aduana de Neuquén',
  'Valparaíso': 'Aduana de Valparaíso',
  'San Juan': 'Aduana de San Juan',
  'La Serena': 'Aduana de Coquimbo',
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

// Cuántas horas se tarda desde la salida hasta la aduana y hasta destino, según el paso.
const ROUTE_HOURS: Record<string, { customs: number; destination: number }> = {
  'Paso Los Libertadores': { customs: 5, destination: 10 },
  'Complejo Pino Hachado': { customs: 6, destination: 14 },
  'Paso Agua Negra': { customs: 7, destination: 15 },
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
    RECEIVERS[load.destination.city] ?? unknownParty('Destinatario sin cargar', load.destination.city, load.destination.country)
  // Casi todos salieron hace pocas horas (en hora). Uno de cada cinco, hace mucho: esos van a estar atrasados.
  const departedAt = hoursAgo(n % 5 === 0 ? 18 + (n % 9) : 1 + ((n * 3) % 6))
  const route = ROUTE_HOURS[load.location] ?? { customs: 6, destination: 12 }

  const waybills: Waybill[] = load.crts.map((number, i) => ({
    number,
    status: load.status,
    sender: senderParty,
    receiver,
    goods: goods[i % goods.length],
    packages: 120 + ((n + i) * 37) % 400,
    weightKg: 4_000 + ((n + i) * 1_310) % 9_000,
    valueUsd: 18_000 + ((n + i) * 7_450) % 60_000,
    incoterm: INCOTERMS[(n + i) % INCOTERMS.length],
    issuedAt: departedAt,
    delay: null, // lo calcula el servicio
    internalNote: '',
    attachments: demoWaybillFiles(load.mic, number, goods[i % goods.length], departedAt),
  }))

  const truck = truckFor(n)

  return {
    ...load,
    carrier: CARRIERS[n % CARRIERS.length],
    truck,
    internalNote: n % 4 === 1 ? 'El chofer avisó por WhatsApp que hay demora en el paso por nieve. Volver a llamar a las 10.' : '',
    attachments: demoMicFiles(load.mic, truck.plate, n, departedAt),
    departedAt,
    customsExit: CUSTOMS[load.origin.city] ?? `Aduana de ${load.origin.city}`,
    customsEntry: CUSTOMS[load.destination.city] ?? `Aduana de ${load.destination.city}`,
    expectedAtCustoms: hoursAfter(departedAt, route.customs),
    expectedAtDestination: hoursAfter(departedAt, route.destination),
    delay: null, // lo calcula el servicio
    waybills,
  }
}