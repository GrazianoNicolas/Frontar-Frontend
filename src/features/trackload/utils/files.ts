export const MAX_FILE_KB = 1024

// ¿Se puede subir? null = sí; si no, el motivo. La usan el formulario (para avisar al elegir) y el servicio.
export function fileProblem(file: File): string | null {
  const isPdf = file.type === 'application/pdf'
  if (!isPdf && !file.type.startsWith('image/')) return `${file.name}: sólo se pueden subir imágenes o PDF.`
  if (file.size > MAX_FILE_KB * 1024) return `${file.name} pesa más de 1 MB.`
  return null
}

// 2048 → '2 KB', 1_300_000 → '1,2 MB'
export function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`
  return `${(bytes / 1024 / 1024).toLocaleString('es-AR', { maximumFractionDigits: 1 })} MB`
}