export type CompanyType = 'carrier' | 'shipper'

export type Company = {
  id: string
  name: string
  cuit: string // sólo números: '30712345678'
  type: CompanyType
  active: boolean
  city: string
  country: string
  province: string
}

export type CompanyInput = Omit<Company, 'id' | 'active'>

export type CompanyErrors = Partial<Record<keyof CompanyInput, string>>

export type CompanyStatus = 'active' | 'inactive'

export const ALL = 'all' // "sin filtro" en los desplegables

export type CompanyFilters = {
  status: CompanyStatus
  type: CompanyType | typeof ALL
  country: string // un país, o ALL
  province: string
  city: string
  search: string
}