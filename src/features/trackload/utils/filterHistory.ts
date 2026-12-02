import { OUTCOME_FILTERS } from '../constants'
import type { HistoryItem, LoadOutcome } from '../types'

// Todos los resultados posibles, en el orden de los checkboxes.
export const ALL_OUTCOMES = Object.keys(OUTCOME_FILTERS) as LoadOutcome[]

export type HistoryFilters = {
  outcomes: LoadOutcome[] // los tildados; arranca con todos
  carrier: string // el CUIT/RUT del transportista, o 'all'
}

// Igual que filterCompanies: una función pura. Lo filtrado se calcula, no se guarda.
export function filterHistory(items: HistoryItem[], { outcomes, carrier }: HistoryFilters) {
  return items.filter(
    (item) => outcomes.includes(item.outcome) && (carrier === 'all' || item.carrier.taxId === carrier),
  )
}

// Tildar o destildar uno: si estaba lo saca, si no estaba lo agrega (y respeta el orden de ALL_OUTCOMES).
export function toggleOutcome(selected: LoadOutcome[], outcome: LoadOutcome) {
  return selected.includes(outcome)
    ? selected.filter((value) => value !== outcome)
    : ALL_OUTCOMES.filter((value) => value === outcome || selected.includes(value))
}

// Los transportistas que aparecen en lo que llegó, para el desplegable (sin repetir, por nombre).
export function getCarrierOptions(items: HistoryItem[]) {
  const byTaxId = new Map(items.map((item) => [item.carrier.taxId, item.carrier.name]))
  return [...byTaxId].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label))
}

// Cuántos hay de cada resultado, para el número al lado de cada checkbox.
// Recibe la lista ya filtrada por transportista (pero no por resultado), así cada uno dice cuántos suma.
export function countByOutcome(items: HistoryItem[]): Record<LoadOutcome, number> {
  const counts = { delivered: 0, incident: 0, other: 0, voided: 0 }
  for (const item of items) counts[item.outcome] += 1
  return counts
}

// Los números de arriba de la tabla.
export function summarizeHistory(items: HistoryItem[]) {
  const billable = items.filter((item) => item.billable)
  return {
    total: items.length,
    billable: billable.length,
    waybills: billable.reduce((sum, item) => sum + item.crts.length, 0),
  }
}