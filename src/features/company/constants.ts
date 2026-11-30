import type { LucideIcon } from 'lucide-react'
import { Package, Truck } from 'lucide-react'
import type { CompanyType } from './types'

type CompanyTypeInfo = {
  label: string
  description: string
  icon: LucideIcon
}

export const COMPANY_TYPES: Record<CompanyType, CompanyTypeInfo> = {
  carrier: {
    label: 'Transportista',
    description: 'Lleva la mercadería: pone los camiones y los choferes.',
    icon: Truck,
  },
  shipper: {
    label: 'Dador de carga',
    description: 'Manda su mercadería y contrata a un transportista para moverla.',
    icon: Package,
  },
}