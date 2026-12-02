import type { DateRange } from '../types'

// Date → '2026-11-01' (en tu hora, que es lo que espera un <input type="date">)
export function toDateInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// El mes de `today` corrido `offset` meses: 0 = este mes, -1 = el mes pasado.
// El día 0 de un mes es el último día del anterior: así JavaScript te da el fin de mes sin contar días.
export function monthRange(today: Date, offset = 0): DateRange {
  const first = new Date(today.getFullYear(), today.getMonth() + offset, 1)
  const last = new Date(today.getFullYear(), today.getMonth() + offset + 1, 0)
  return { from: toDateInput(first), to: toDateInput(last) }
}

const monthFormat = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' })
// '2026-11-01' → 'noviembre de 2026'
export const formatMonth = (date: string) => monthFormat.format(new Date(`${date}T00:00:00`))

// Date → '2026-12-01T14:30' (lo que espera un <input type="datetime-local">, en tu hora)
export function toDateTimeInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${toDateInput(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}