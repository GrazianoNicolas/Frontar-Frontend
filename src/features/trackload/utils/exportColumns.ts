import { OUTCOME_LABELS } from '../constants'
import type { HistoryItem } from '../types'

// Las columnas que puede tener la hoja "Viajes". Cada una sabe su título, su ancho y cómo sacar su valor de un viaje.
// Agregar una columna nueva = agregar un objeto acá: el selector y el Excel la toman solos.
export type ExportColumnKey =
  | 'mic'
  | 'crts'
  | 'carrier'
  | 'taxId'
  | 'sender'
  | 'receiver'
  | 'origin'
  | 'destination'
  | 'departedAt'
  | 'closedAt'
  | 'outcome'
  | 'note'
  | 'billable'
  | 'packages'
  | 'weightKg'
  | 'valueUsd'

export type ExportColumn = {
  key: ExportColumnKey
  header: string
  width: number
  numFmt?: string // formato de Excel: fechas y números
  value: (item: HistoryItem) => string | number | Date
}

const DATE_TIME = 'dd/mm/yyyy hh:mm'
const NUMBER = '#,##0'

export const EXPORT_COLUMNS: ExportColumn[] = [
  { key: 'mic', header: 'MIC', width: 12, value: (item) => item.mic },
  { key: 'crts', header: 'CRT', width: 22, value: (item) => item.crts.join(', ') },
  { key: 'carrier', header: 'Transportista', width: 28, value: (item) => item.carrier.name },
  { key: 'taxId', header: 'CUIT/RUT', width: 16, value: (item) => item.carrier.taxId },
  { key: 'sender', header: 'Remitente', width: 26, value: (item) => item.sender },
  { key: 'receiver', header: 'Destinatario', width: 28, value: (item) => item.receiver },
  { key: 'origin', header: 'Origen', width: 22, value: (item) => `${item.origin.city}, ${item.origin.country}` },
  {
    key: 'destination',
    header: 'Destino',
    width: 22,
    value: (item) => `${item.destination.city}, ${item.destination.country}`,
  },
  // Fechas de verdad (no texto): así en el Excel se pueden ordenar y filtrar por mes.
  { key: 'departedAt', header: 'Salida', width: 17, numFmt: DATE_TIME, value: (item) => toExcelDate(item.departedAt) },
  { key: 'closedAt', header: 'Cierre', width: 17, numFmt: DATE_TIME, value: (item) => toExcelDate(item.closedAt) },
  { key: 'outcome', header: 'Resultado', width: 13, value: (item) => OUTCOME_LABELS[item.outcome] },
  { key: 'note', header: 'Motivo', width: 40, value: (item) => item.note },
  { key: 'billable', header: 'Facturable', width: 11, value: (item) => (item.billable ? 'Sí' : 'No') },
  { key: 'packages', header: 'Bultos', width: 9, numFmt: NUMBER, value: (item) => item.packages },
  { key: 'weightKg', header: 'Peso (kg)', width: 11, numFmt: NUMBER, value: (item) => item.weightKg },
  { key: 'valueUsd', header: 'Valor (USD)', width: 13, numFmt: NUMBER, value: (item) => item.valueUsd },
]

export const ALL_COLUMN_KEYS = EXPORT_COLUMNS.map((column) => column.key)

// El MIC identifica cada fila: siempre sale, no se puede destildar.
export const REQUIRED_COLUMN: ExportColumnKey = 'mic'

// Las columnas tildadas, en el orden de EXPORT_COLUMNS (no en el orden en que las tildaste).
export function pickColumns(keys: ExportColumnKey[]) {
  return EXPORT_COLUMNS.filter((column) => column.key === REQUIRED_COLUMN || keys.includes(column.key))
}

// Excel no sabe de husos horarios: exceljs escribe la hora UTC, y en Argentina se vería 3 horas adelantada.
// Le restamos la diferencia para que en la celda quede la hora que ves en la pantalla.
function toExcelDate(iso: string) {
  const date = new Date(iso)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
}