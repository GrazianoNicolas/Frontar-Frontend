import type { CompanyErrors, CompanyInput } from '../types'

export function validateCompany(values: CompanyInput): CompanyErrors {
  const errors: CompanyErrors = {}

  if (values.name.trim() === '') errors.name = 'Ingresá la razón social.'
  if (values.cuit.replace(/\D/g, '').length !== 11) errors.cuit = 'El CUIT tiene 11 números.'
  if (values.city.trim() === '') errors.city = 'Ingresá la ciudad.'
  if (values.province.trim() === '') errors.province = 'Ingresá la provincia.'
  if (values.country.trim() === '') errors.country = 'Ingresá el país.'

  return errors
}