import type { DocumentType, UserType } from './types'

export const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: 'dni', label: 'DNI' },
  { value: 'cuit', label: 'CUIT' },
  { value: 'cuil', label: 'CUIL' },
  { value: 'passport', label: 'Pasaporte' },
]

export const USER_TYPES: { value: UserType; label: string }[] = [
  { value: 'transport_agent', label: 'Agente de transporte' },
  { value: 'carrier', label: 'Transportista' },
  { value: 'shipper', label: 'Exportador / importador' },
  { value: 'customs_broker', label: 'Despachante de aduana' },
]

export const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrador',
  operador: 'Operador',
}

export const MAX_PHOTO_BYTES = 1024 * 1024 // 1 MB
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']