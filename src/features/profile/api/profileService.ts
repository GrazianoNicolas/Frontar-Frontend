import type { User } from '@/features/auth'
import type { Profile } from '../types'

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function storageKey(userId: string) {
  return `frontar:profile:${userId}`
}

function emptyProfile(user: User): Profile {
  const [firstName = '', ...rest] = user.name.split(' ')
  return {
    firstName,
    lastName: rest.join(' '),
    birthDate: '',
    documentType: 'dni',
    documentNumber: '',
    position: '',
    company: '',
    userType: 'transport_agent',
    contactEmail: user.email,
    phone: '',
    photo: null,
    licenseNumber: '',
  }
}

export async function getProfile(user: User): Promise<Profile> {
  await wait(400)
  try {
    const stored = localStorage.getItem(storageKey(user.id))
    if (stored) return { ...emptyProfile(user), ...JSON.parse(stored) }
  } catch {
    // Si lo guardado está roto, arrancamos de cero.
  }
  return emptyProfile(user)
}

export async function saveProfile(userId: string, profile: Profile): Promise<Profile> {
  await wait(600)
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(profile))
  } catch {
    throw new Error('No se pudo guardar. Probá con una foto más liviana.')
  }
  return profile
}

export async function changePassword(current: string, next: string): Promise<void> {
  await wait(800)
  if (current === next) throw new Error('La nueva contraseña tiene que ser distinta de la actual.')
}