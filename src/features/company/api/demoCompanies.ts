import type { Company } from '../types'

// La empresa de cada usuario de prueba del login, por id de usuario.
export const DEMO_COMPANIES: Record<string, Company> = {
  '1': {
    id: '10',
    name: 'Transportes Andinos S.A.',
    cuit: '30712345678',
    type: 'carrier',
    active: true,
    city: 'Mendoza',
    country: 'Argentina',
    province: 'Mendoza',
  },
  '2': {
    id: '20',
    name: 'Bodegas del Sur S.R.L.',
    cuit: '30598765432',
    type: 'shipper',
    active: true,
    city: 'San Juan',
    country: 'Argentina',
    province: 'San Juan',
  },
}