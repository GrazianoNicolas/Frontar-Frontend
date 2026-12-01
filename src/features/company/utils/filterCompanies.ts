import { ALL } from '../types'
import type { Company, CompanyFilters } from '../types'

export function filterCompanies(companies: Company[], filters: CompanyFilters) {
  const { status, type, country, province, city, search } = filters
  const text = search.trim().toLowerCase()
  const digits = text.replace(/\D/g, '')

  return companies
    .filter((c) => c.active === (status === 'active'))
    .filter((c) => type === ALL || c.type === type)
    .filter((c) => country === ALL || c.country === country)
    .filter((c) => province === ALL || c.province === province)
    .filter((c) => city === ALL || c.city === city)
    .filter(
      (c) =>
        text === '' ||
        c.name.toLowerCase().includes(text) ||
        c.city.toLowerCase().includes(text) ||
        (digits !== '' && c.cuit.includes(digits)),
    )
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function countByStatus(companies: Company[]) {
  const active = companies.filter((c) => c.active).length
  return { active, inactive: companies.length - active }
}

// Valores distintos, ordenados: ['Argentina', 'Chile'].
function unique(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b))
}

// Las opciones de cada desplegable salen de las empresas que hay, y se encadenan:
// las provincias son las del país elegido, y las ciudades las de esa provincia.
export function getLocationOptions(companies: Company[], { status, country, province }: CompanyFilters) {
  const pool = companies.filter((c) => c.active === (status === 'active'))
  const inCountry = pool.filter((c) => country === ALL || c.country === country)
  const inProvince = inCountry.filter((c) => province === ALL || c.province === province)

  return {
    countries: unique(pool.map((c) => c.country)),
    provinces: unique(inCountry.map((c) => c.province)),
    cities: unique(inProvince.map((c) => c.city)),
  }
}

export function hasActiveFilters({ type, country, province, city, search }: CompanyFilters) {
  return type !== ALL || country !== ALL || province !== ALL || city !== ALL || search !== ''
}