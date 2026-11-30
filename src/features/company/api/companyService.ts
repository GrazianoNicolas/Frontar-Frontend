import type { User } from '@/features/auth'
import type { Company } from '../types'
import { DEMO_COMPANIES } from './demoCompanies'

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Simula GET /api/companies/me: el backend sabe quién sos por el token.
// null = el usuario no tiene empresa asignada.
export async function getMyCompany(user: User): Promise<Company | null> {
  await wait(500)
  return DEMO_COMPANIES[user.id] ?? null
}