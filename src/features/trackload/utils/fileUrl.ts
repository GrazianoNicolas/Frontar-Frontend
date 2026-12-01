// Algunos navegadores no muestran un PDF que viene como data URL adentro de un iframe.
// Lo pasamos a un "blob URL" (una dirección temporal en memoria), que todos muestran.
// Con el backend, `url` ya es una dirección normal (https://…) y se usa tal cual.
export function openableUrl(url: string): string {
  if (!url.startsWith('data:')) return url
  const [header, data] = url.split(',')
  const type = header.slice(5).split(';')[0]
  const isBase64 = header.endsWith(';base64')
  const text = isBase64 ? atob(data) : decodeURIComponent(data)
  const bytes = Uint8Array.from(text, (char) => char.charCodeAt(0))
  return URL.createObjectURL(new Blob([isBase64 ? bytes : text], { type }))
}

// Libera la memoria del blob URL cuando ya no se usa.
export function releaseUrl(url: string) {
  if (url.startsWith('blob:')) URL.revokeObjectURL(url)
}