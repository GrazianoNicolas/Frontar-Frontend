import type { HistoryItem, LoadOutcome } from '../types'

// 'all' = sin filtro, como en StatusFilter.
export type HistoryFilters = {
  outcome: LoadOutcome | 'all'
  carrier: string // el CUIT/RUT del transportista, o 'all'
}

// Igual que filterCompanies: una función pura. Lo filtrado se calcula, no se guarda.
export function filterHistory(items: HistoryItem[], { outcome, carrier }: HistoryFilters) {
  return items.filter(
    (item) => (outcome === 'all' || item.outcome === outcome) && (carrier === 'all' || item.carrier.taxId === carrier),
  )
}

// Los transportistas que aparecen en lo que llegó, para el desplegable (sin repetir, por nombre).
export function getCarrierOptions(items: HistoryItem[]) {
  const byTaxId = new Map(items.map((item) => [item.carrier.taxId, item.carrier.name]))
  return [...byTaxId].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label))
}

// Los números de arriba de la tabla.
export function summarizeHistory(items: HistoryItem[]) {
  const billable = items.filter((item) => item.billable)
  const count = (outcome: LoadOutcome) => items.filter((item) => item.outcome === outcome).length
  return {
    total: items.length,
    billable: billable.length,
    waybills: billable.reduce((sum, item) => sum + item.crts.length, 0),
    delivered: count('delivered'),
    voided: count('voided'),
    incident: count('incident'),
    other: count('other'),
  }
}