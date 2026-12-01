import type { Company } from '../types'

// Lo que hay en la "base" la primera vez que abrís la app.
export const DEMO_COMPANIES: Company[] = [
  { id: '10', name: 'Transportes Andinos S.A.', cuit: '30712345678', type: 'carrier', active: true, city: 'Mendoza', province: 'Mendoza', country: 'Argentina' },
  { id: '20', name: 'Bodegas del Sur S.R.L.', cuit: '30598765432', type: 'shipper', active: true, city: 'San Juan', province: 'San Juan', country: 'Argentina' },
  { id: '30', name: 'Logística Cordillera S.A.', cuit: '30701112223', type: 'carrier', active: true, city: 'Los Andes', province: 'Valparaíso', country: 'Chile' },
  { id: '40', name: 'Frutas del Valle S.A.', cuit: '30655544433', type: 'shipper', active: true, city: 'General Roca', province: 'Río Negro', country: 'Argentina' },
  { id: '50', name: 'Expreso Pampa Norte', cuit: '30688877766', type: 'carrier', active: true, city: 'Rosario', province: 'Santa Fe', country: 'Argentina' },
  { id: '60', name: 'Aceitera Cuyana S.A.', cuit: '30622233344', type: 'shipper', active: false, city: 'San Rafael', province: 'Mendoza', country: 'Argentina' },
  { id: '70', name: 'Fletes Aconcagua', cuit: '30699988877', type: 'carrier', active: false, city: 'Uspallata', province: 'Mendoza', country: 'Argentina' },
  { id: '80', name: 'Agroexport Cuyo S.A.', cuit: '30655512345', type: 'shipper', active: true, city: 'San Rafael', province: 'Mendoza', country: 'Argentina' },
  { id: '90', name: 'Transportes del Plata', cuit: '30644455566', type: 'carrier', active: true, city: 'Buenos Aires', province: 'Buenos Aires', country: 'Argentina' },
  { id: '100', name: 'Vinos de Altura S.A.', cuit: '30633344455', type: 'shipper', active: true, city: 'Luján de Cuyo', province: 'Mendoza', country: 'Argentina' },
  { id: '110', name: 'Cargas Rápidas Ltda.', cuit: '76123456789', type: 'carrier', active: true, city: 'Santiago', province: 'Metropolitana', country: 'Chile' },
  { id: '120', name: 'Salmones del Pacífico', cuit: '76987654321', type: 'shipper', active: true, city: 'Puerto Montt', province: 'Los Lagos', country: 'Chile' },
  { id: '130', name: 'Uruguay Logística S.A.', cuit: '21345678901', type: 'carrier', active: true, city: 'Montevideo', province: 'Montevideo', country: 'Uruguay' },
  { id: '140', name: 'Lácteos Orientales', cuit: '21456789012', type: 'shipper', active: true, city: 'Colonia', province: 'Colonia', country: 'Uruguay' },
  { id: '150', name: 'Rodoviária Sul Ltda.', cuit: '12345678000199', type: 'carrier', active: true, city: 'Porto Alegre', province: 'Rio Grande do Sul', country: 'Brasil' },
  { id: '160', name: 'Granos del Litoral', cuit: '30611122233', type: 'shipper', active: true, city: 'Rosario', province: 'Santa Fe', country: 'Argentina' },
]

// Qué empresa tiene cada usuario de prueba del login (id de usuario → id de empresa).
export const DEMO_USER_COMPANY: Record<string, string> = {
  '1': '10',
  '2': '20',
}