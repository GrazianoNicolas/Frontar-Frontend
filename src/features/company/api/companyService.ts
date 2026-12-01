import type { User } from '@/features/auth'
import type { Company, CompanyInput } from '../types'
import { DEMO_COMPANIES, DEMO_USER_COMPANY } from './demoCompanies'

const STORAGE_KEY = 'frontar:companies'

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function readAll(): Company[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      // Si guardaste empresas antes de que existiera la provincia, la reciben vacía.
      const saved = JSON.parse(stored) as Array<Omit<Company, 'province'> & { province?: string }>
      return saved.map((c) => ({ ...c, province: c.province ?? '' }))
    }
  } catch {
    // Si lo guardado está roto, volvemos a los datos de prueba.
  }
  return DEMO_COMPANIES
}

function writeAll(companies: Company[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(companies))
}

function findOrFail(companies: Company[], id: string) {
  const company = companies.find((c) => c.id === id)
  if (!company) throw new Error('La empresa ya no existe.')
  return company
}

function isAdmin(user: User) {
  return user.role === 'admin'
}

function onlyAdmin(user: User) {
  if (!isAdmin(user)) throw new Error('No tenés permiso para hacer esto.')
}

// El CUIT no se puede repetir. Si es de una empresa borrada, sólo el admin se entera de cuál es.
function checkCuit(user: User, companies: Company[], cuit: string, ownId?: string) {
  const other = companies.find((c) => c.cuit === cuit && c.id !== ownId)
  if (!other) return
  if (other.active) throw new Error(`Ya existe una empresa con ese CUIT: ${other.name}.`)
  if (isAdmin(user)) throw new Error(`Ese CUIT es de ${other.name}, que está borrada. Reactivala desde "Borradas".`)
  throw new Error('Ese CUIT no se puede usar. Consultá con un administrador.')
}

function clean(input: CompanyInput): CompanyInput {
  return {
    ...input,
    name: input.name.trim(),
    cuit: input.cuit.replace(/\D/g, ''),
    city: input.city.trim(),
    province: input.province.trim(),
    country: input.country.trim(),
  }
}

// GET /companies
// El admin recibe todas; el resto, sólo las activas. Las borradas no salen del "servidor".
export async function listCompanies(user: User): Promise<Company[]> {
  await wait(500)
  const companies = readAll()
  return isAdmin(user) ? companies : companies.filter((c) => c.active)
}

// GET /companies/:id
// Una borrada, para alguien que no es admin, "no existe".
export async function getCompany(user: User, id: string): Promise<Company> {
  await wait(400)
  const company = readAll().find((c) => c.id === id)
  if (!company || (!company.active && !isAdmin(user))) throw new Error('No encontramos esa empresa.')
  return company
}

// GET /companies/me (null = el usuario no tiene empresa)
export async function getMyCompany(user: User): Promise<Company | null> {
  await wait(500)
  const companyId = DEMO_USER_COMPANY[user.id]
  return readAll().find((c) => c.id === companyId) ?? null
}

// POST /companies
export async function createCompany(user: User, input: CompanyInput): Promise<Company> {
  await wait(600)
  const companies = readAll()
  const data = clean(input)
  checkCuit(user, companies, data.cuit)
  const company: Company = { ...data, id: crypto.randomUUID(), active: true }
  writeAll([...companies, company])
  return company
}

// PUT /companies/:id
export async function updateCompany(user: User, id: string, input: CompanyInput): Promise<Company> {
  await wait(600)
  const companies = readAll()
  const data = clean(input)
  checkCuit(user, companies, data.cuit, id)
  const updated: Company = { ...findOrFail(companies, id), ...data }
  writeAll(companies.map((c) => (c.id === id ? updated : c)))
  return updated
}

// PATCH /companies/:id  { active } (sólo admin)
// "Borrar" en pantalla es esto: active = false. La empresa sigue en la base y el admin la puede reactivar.
export async function setCompanyActive(user: User, id: string, active: boolean): Promise<Company> {
  await wait(400)
  onlyAdmin(user)
  const companies = readAll()
  const updated: Company = { ...findOrFail(companies, id), active }
  writeAll(companies.map((c) => (c.id === id ? updated : c)))
  return updated
}

export async function setCompaniesActive(user: User, ids: string[], active: boolean): Promise<Company[]> {
  await wait(500)
  onlyAdmin(user)
  const companies = readAll()
  const wanted = new Set(ids)
  const next = companies.map((c) => (wanted.has(c.id) ? { ...c, active } : c))
  writeAll(next)
  return next.filter((c) => wanted.has(c.id))
}