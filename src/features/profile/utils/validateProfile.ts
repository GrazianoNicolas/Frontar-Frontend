import type { Profile, ProfileErrors } from '../types'
​
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
​
function onlyDigits(text: string) {
  return text.replace(/\D/g, '')
}
​
function yearsSince(date: string) {
  const birth = new Date(date)
  const today = new Date()
  let years = today.getFullYear() - birth.getFullYear()
  const beforeBirthday =
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  if (beforeBirthday) years--
  return years
}
​
export function validateProfile(profile: Profile): ProfileErrors {
  const errors: ProfileErrors = {}
​
  if (profile.firstName.trim() === '') errors.firstName = 'Ingresá tu nombre'
   else if (/\d/.test(profile.firstName)) errors.firstName = 'El nombre no lleva números'
  if (profile.lastName.trim() === '') errors.lastName = 'Ingresá tu apellido'
   else if (/\d/.test(profile.lastName)) errors.lastName = 'El apellido no lleva números'
​
  if (profile.birthDate !== '') {
    const age = yearsSince(profile.birthDate)
    if (age < 0) errors.birthDate = 'La fecha no puede ser futura'
    else if (age < 18) errors.birthDate = 'Tenés que ser mayor de 18 años'
  }
​
  const doc = profile.documentNumber.trim()
  if (doc !== '') {
    if (profile.documentType === 'dni' && !/^\d{7,8}$/.test(onlyDigits(doc))) {
      errors.documentNumber = 'El DNI tiene 7 u 8 números'
    }
    if (
      (profile.documentType === 'cuit' || profile.documentType === 'cuil') &&
      onlyDigits(doc).length !== 11
    ) {
      errors.documentNumber = 'Tiene que tener 11 números'
    }
    if (profile.documentType === 'passport' && !/^[a-zA-Z0-9]{6,9}$/.test(doc)) {
      errors.documentNumber = 'Entre 6 y 9 letras o números'
    }
  }
​
  if (profile.contactEmail.trim() === '') errors.contactEmail = 'Ingresá un correo'
  else if (!EMAIL.test(profile.contactEmail.trim())) errors.contactEmail = 'El correo no parece válido'
​
  if (profile.phone !== '') {
    if (!/^[\d\s()+-]+$/.test(profile.phone)) errors.phone = 'Sólo números, espacios, +, - y ()'
    else if (onlyDigits(profile.phone).length < 8) errors.phone = 'Tiene que tener al menos 8 números'
  }
​
  return errors
}