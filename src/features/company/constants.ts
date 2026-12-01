import type { LucideIcon } from 'lucide-react'
import { Package, Truck } from 'lucide-react'
import { ALL } from './types'
import type { CompanyFilters, CompanyInput, CompanyType } from './types'

type CompanyTypeInfo = {
  label: string
  plural: string
  description: string
  icon: LucideIcon
}

export const COMPANY_TYPES: Record<CompanyType, CompanyTypeInfo> = {
  carrier: {
    label: 'Transportista',
    plural: 'Transportistas',
    description: 'Lleva la mercadería: pone los camiones y los choferes.',
    icon: Truck,
  },
  shipper: {
    label: 'Dador de carga',
    plural: 'Dadores de carga',
    description: 'Manda su mercadería y contrata a un transportista para moverla.',
    icon: Package,
  },
}

// Para el desplegable del formulario.
export const COMPANY_TYPE_OPTIONS: { value: CompanyType; label: string }[] = [
  { value: 'carrier', label: COMPANY_TYPES.carrier.label },
  { value: 'shipper', label: COMPANY_TYPES.shipper.label },
]

// Para el filtro de la lista: lo mismo más "Todas".
export const TYPE_FILTER_OPTIONS: { value: CompanyType | typeof ALL; label: string }[] = [
  { value: ALL, label: 'Todos los tipos' },
  { value: 'carrier', label: COMPANY_TYPES.carrier.plural },
  { value: 'shipper', label: COMPANY_TYPES.shipper.plural },
]

export const EMPTY_COMPANY: CompanyInput = {
  name: '',
  cuit: '',
  type: 'shipper',
  city: '',
  province: '',
  country: 'Argentina',
}

export const COMPANIES_PAGE_SIZE = 8

export const EMPTY_FILTERS: CompanyFilters = {
  status: 'active',
  type: ALL,
  country: ALL,
  province: ALL,
  city: ALL,
  search: '',
}