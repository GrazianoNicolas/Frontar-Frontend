import { useEffect, useState } from 'react'
import { ALL_COLUMN_KEYS, type ExportColumnKey } from '../utils/exportColumns'

const KEY = 'frontar.historyColumns'

// Lo que viene del navegador puede ser cualquier cosa (o algo viejo): nos quedamos sólo con claves que existen.
function readColumns(): ExportColumnKey[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!Array.isArray(stored)) return ALL_COLUMN_KEYS
    return ALL_COLUMN_KEYS.filter((key) => stored.includes(key))
  } catch {
    return ALL_COLUMN_KEYS
  }
}

// Las columnas elegidas para el Excel. Se recuerdan en este navegador, como la vista Tarjetas/Filas:
// si siempre le mandás lo mismo al transportista, no las elegís cada mes.
export function useExportColumns() {
  const [columns, setColumns] = useState<ExportColumnKey[]>(readColumns)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(columns))
    } catch {
      // Si el navegador no deja guardar, igual funciona: sólo no se recuerda.
    }
  }, [columns])

  return [columns, setColumns] as const
}