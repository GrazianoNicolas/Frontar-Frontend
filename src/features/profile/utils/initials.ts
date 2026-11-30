export function initials(firstName: string, lastName: string) {
  const letters = (firstName.trim()[0] ?? '') + (lastName.trim()[0] ?? '')
  return letters.toUpperCase() || '?'
}