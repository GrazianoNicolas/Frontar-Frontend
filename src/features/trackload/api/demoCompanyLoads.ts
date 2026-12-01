import type { Load } from '../types'
​
// Las cargas de cada empresa de prueba (por id de empresa).
// En `company` va la otra empresa del viaje: el cliente si la empresa es transportista,
// el transportista si es dador de carga.
export const DEMO_COMPANY_LOADS: Record<string, Load[]> = {
  '10': [
    {
      id: '101',
      mic: 'MIC-1235',
      company: 'Bodegas del Sur S.R.L.',
      origin: { city: 'San Juan', country: 'Argentina' },
      destination: { city: 'Santiago', country: 'Chile' },
      location: 'Paso Los Libertadores',
      status: 'in_transit',
      crts: ['CRT-987', 'CRT-754', 'CRT-342'],
      products: 6,
    },
    {
      id: '102',
      mic: 'MIC-1241',
      company: 'Frutas del Valle S.A.',
      origin: { city: 'General Roca', country: 'Argentina' },
      destination: { city: 'Valparaíso', country: 'Chile' },
      location: 'Complejo Pino Hachado',
      status: 'customs',
      crts: ['CRT-221', 'CRT-222'],
      products: 2,
    },
    {
      id: '103',
      mic: 'MIC-1250',
      company: 'Bodegas del Sur S.R.L.',
      origin: { city: 'Mendoza', country: 'Argentina' },
      destination: { city: 'Los Andes', country: 'Chile' },
      location: 'Uspallata',
      status: 'in_transit',
      crts: ['CRT-410'],
      products: 1,
    },
  ],
  '20': [
    {
      id: '201',
      mic: 'MIC-1235',
      company: 'Transportes Andinos S.A.',
      origin: { city: 'San Juan', country: 'Argentina' },
      destination: { city: 'Santiago', country: 'Chile' },
      location: 'Paso Los Libertadores',
      status: 'in_transit',
      crts: ['CRT-987', 'CRT-754', 'CRT-342'],
      products: 6,
    },
    {
      id: '202',
      mic: 'MIC-1250',
      company: 'Transportes Andinos S.A.',
      origin: { city: 'Mendoza', country: 'Argentina' },
      destination: { city: 'Los Andes', country: 'Chile' },
      location: 'Uspallata',
      status: 'in_transit',
      crts: ['CRT-410'],
      products: 1,
    },
  ],
  '30': [
    {
      id: '301',
      mic: 'MIC-1262',
      company: 'Frutas del Valle S.A.',
      origin: { city: 'Neuquén', country: 'Argentina' },
      destination: { city: 'Concepción', country: 'Chile' },
      location: 'Aduana Pino Hachado',
      status: 'customs',
      crts: ['CRT-530', 'CRT-531'],
      products: 4,
    },
  ],
}