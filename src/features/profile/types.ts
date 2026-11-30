export type DocumentType = 'dni' | 'cuit' | 'cuil' | 'passport'

export type UserType = 'transport_agent' | 'carrier' | 'shipper' | 'customs_broker'

export type Profile = {
  firstName: string
  lastName: string
  birthDate: string // 'YYYY-MM-DD', o '' si no la cargó
  documentType: DocumentType
  documentNumber: string
  position: string
  company: string
  userType: UserType
  contactEmail: string
  licenseNumber: string
  phone: string
  photo: string | null // la imagen como texto (data URL), o null si no tiene
}

export type ProfileErrors = Partial<Record<keyof Profile, string>>