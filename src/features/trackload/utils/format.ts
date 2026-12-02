const dateFormat = new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const numberFormat = new Intl.NumberFormat('es-AR')
const usdFormat = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export const formatDate = (iso: string) => dateFormat.format(new Date(iso)) // 28/11/2026
export const formatNumber = (n: number) => numberFormat.format(n) // 12.450
export const formatUsd = (n: number) => usdFormat.format(n) // US$ 45.300

const dateTimeFormat = new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
export const formatDateTime = (iso: string) => dateTimeFormat.format(new Date(iso)) // 01/12, 14:30

// 5 → "5 h", 30 → "1 d 6 h"
export function formatHours(hours: number) {
  if (hours < 24) return `${hours} h`
  const days = Math.floor(hours / 24)
  const rest = hours % 24
  return rest === 0 ? `${days} d` : `${days} d ${rest} h`
}

// Cuánto tiempo pasó entre dos fechas: "45 min", "1 h 15 min"
export function formatDuration(fromIso: string, toIso: string) {
  const minutes = Math.round((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 60_000)
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}
