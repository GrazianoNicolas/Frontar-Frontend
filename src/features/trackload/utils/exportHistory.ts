import type { Row } from 'exceljs' // `import type` sólo trae el tipo: no suma nada al bundle
import { OUTCOME_LABELS } from '../constants'
import type { DateRange, HistoryItem } from '../types'

const BRAND = 'FF14294A' // el azul de FRONTAR, en ARGB (el Excel quiere la transparencia adelante)

// Arma un .xlsx con dos hojas y lo descarga:
//  - "Viajes": una fila por MIC, con todo lo que hace falta para cobrarlo.
//  - "Por transportista": cuántos viajes facturables tiene cada uno, para pasarle la cuenta del mes.
// exceljs pesa casi 1 MB: con import() se baja recién cuando alguien toca "Exportar", no al abrir la app.
export async function exportHistory(items: HistoryItem[], range: DateRange) {
  const { default: ExcelJS } = await import('exceljs')
  const book = new ExcelJS.Workbook()
  book.creator = 'FRONTAR'

  // ---- Hoja 1: Viajes ----
  const trips = book.addWorksheet('Viajes', { views: [{ state: 'frozen', ySplit: 1 }] })
  trips.columns = [
    { header: 'MIC', key: 'mic', width: 12 },
    { header: 'CRT', key: 'crts', width: 22 },
    { header: 'Transportista', key: 'carrier', width: 28 },
    { header: 'CUIT/RUT', key: 'taxId', width: 16 },
    { header: 'Remitente', key: 'sender', width: 26 },
    { header: 'Destinatario', key: 'receiver', width: 28 },
    { header: 'Origen', key: 'origin', width: 22 },
    { header: 'Destino', key: 'destination', width: 22 },
    { header: 'Salida', key: 'departedAt', width: 17, style: { numFmt: 'dd/mm/yyyy hh:mm' } },
    { header: 'Cierre', key: 'closedAt', width: 17, style: { numFmt: 'dd/mm/yyyy hh:mm' } },
    { header: 'Resultado', key: 'outcome', width: 13 },
    { header: 'Motivo', key: 'note', width: 40 },
    { header: 'Facturable', key: 'billable', width: 11 },
    { header: 'Bultos', key: 'packages', width: 9, style: { numFmt: '#,##0' } },
    { header: 'Peso (kg)', key: 'weightKg', width: 11, style: { numFmt: '#,##0' } },
    { header: 'Valor (USD)', key: 'valueUsd', width: 13, style: { numFmt: '#,##0' } },
  ]
  for (const item of items) {
    trips.addRow({
      ...item,
      crts: item.crts.join(', '),
      carrier: item.carrier.name,
      taxId: item.carrier.taxId,
      origin: `${item.origin.city}, ${item.origin.country}`,
      destination: `${item.destination.city}, ${item.destination.country}`,
      // Fechas de verdad (no texto): así en el Excel se pueden ordenar y filtrar por mes.
      departedAt: toExcelDate(item.departedAt),
      closedAt: toExcelDate(item.closedAt),
      outcome: OUTCOME_LABELS[item.outcome],
      billable: item.billable ? 'Sí' : 'No',
    })
  }
  styleHeader(trips.getRow(1))
  trips.autoFilter = { from: 'A1', to: { row: 1, column: trips.columnCount } }
​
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
  download(new Blob([buffer], { type: XLSX_TYPE }), `historial-${range.from}-al-${range.to}.xlsx`)
}

// Excel no sabe de husos horarios: exceljs escribe la hora UTC, y en Argentina se vería 3 horas adelantada.
// Le restamos la diferencia para que en la celda quede la hora que ves en la pantalla.
function toExcelDate(iso: string) {
  const date = new Date(iso)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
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