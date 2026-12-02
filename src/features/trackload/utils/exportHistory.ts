import type { Row } from 'exceljs' // `import type` sólo trae el tipo: no suma nada al bundle
import { OUTCOME_FILTERS } from '../constants'
import type { DateRange, HistoryItem, LoadOutcome } from '../types'
import { pickColumns, type ExportColumnKey } from './exportColumns'

const BRAND = 'FF14294A' // el azul de FRONTAR, en ARGB (el Excel quiere la transparencia adelante)

// Arma un .xlsx con dos hojas y lo descarga:
//  - "Viajes": una fila por MIC, con las columnas que elegiste (ver exportColumns.ts).
//  - "Por transportista": cuántos viajes facturables tiene cada uno, para pasarle la cuenta del mes.
// exceljs pesa casi 1 MB: con import() se baja recién cuando alguien toca "Exportar", no al abrir la app.
export async function exportHistory(
  items: HistoryItem[],
  range: DateRange,
  outcomes: LoadOutcome[],
  columnKeys: ExportColumnKey[],
) {
  const { default: ExcelJS } = await import('exceljs')
  const book = new ExcelJS.Workbook()
  book.creator = 'FRONTAR'

  // ---- Hoja 1: Viajes ----
  const trips = book.addWorksheet('Viajes', { views: [{ state: 'frozen', ySplit: 1 }] })
  const columns = pickColumns(columnKeys)
  trips.columns = columns.map(({ key, header, width, numFmt }) => ({ key, header, width, style: { numFmt } }))
  for (const item of items) {
    // Una fila = { mic: 'MIC-1159', carrier: 'Logística…', … } sólo con las columnas elegidas.
    trips.addRow(Object.fromEntries(columns.map((column) => [column.key, column.value(item)])))
  }
  styleHeader(trips.getRow(1))
  trips.autoFilter = { from: 'A1', to: { row: 1, column: trips.columnCount } }

  // ---- Hoja 2: Por transportista ----
  const carriers = book.addWorksheet('Por transportista')
  carriers.columns = [
    { header: 'Transportista', key: 'name', width: 30 },
    { header: 'CUIT/RUT', key: 'taxId', width: 16 },
    { header: 'Viajes facturables', key: 'billable', width: 18 },
    { header: 'CRT facturables', key: 'waybills', width: 16 },
    { header: 'No facturables', key: 'notBillable', width: 15 },
    { header: 'Peso (kg)', key: 'weightKg', width: 13, style: { numFmt: '#,##0' } },
  ]
  for (const row of totalsByCarrier(items)) carriers.addRow(row)
  styleHeader(carriers.getRow(1))

  const buffer = await book.xlsx.writeBuffer()
  const fileName = `historial-${range.from}-al-${range.to}${outcomesSuffix(outcomes)}.xlsx`
  download(new Blob([buffer], { type: XLSX_TYPE }), fileName)
}

// Si no están todos tildados, el nombre del archivo dice cuáles: "historial-…-entregados-incidentes.xlsx".
function outcomesSuffix(outcomes: LoadOutcome[]) {
  if (outcomes.length === Object.keys(OUTCOME_FILTERS).length) return ''
  return outcomes.map((outcome) => '-' + OUTCOME_FILTERS[outcome].toLowerCase().replaceAll(' ', '-')).join('')
}

const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

function styleHeader(row: Row) {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND } }
}

// Agrupa por transportista: una fila por cada uno, con sus totales. Sólo suma peso de los facturables.
function totalsByCarrier(items: HistoryItem[]) {
  const rows = new Map<
    string,
    { name: string; taxId: string; billable: number; waybills: number; notBillable: number; weightKg: number }
  >()
  for (const item of items) {
    const row = rows.get(item.carrier.taxId) ?? {
      name: item.carrier.name,
      taxId: item.carrier.taxId,
      billable: 0,
      waybills: 0,
      notBillable: 0,
      weightKg: 0,
    }
    if (item.billable) {
      row.billable += 1
      row.waybills += item.crts.length
      row.weightKg += item.weightKg
    } else {
      row.notBillable += 1
    }
    rows.set(item.carrier.taxId, row)
  }
  return [...rows.values()].sort((a, b) => a.name.localeCompare(b.name))
}

// El truco de siempre para descargar algo armado en el navegador: un link invisible que se toca solo.
function download(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}