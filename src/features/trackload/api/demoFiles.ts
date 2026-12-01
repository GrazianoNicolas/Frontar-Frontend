import type { Attachment } from '../types'

// Archivos de prueba armados en el momento, para no depender de nada externo.
// Con el backend, `url` es la dirección real del archivo y este archivo se borra.

// Un PDF mínimo de una página con unas líneas de texto (sin acentos: la fuente básica del PDF no los tiene).
function demoPdf(lines: string[]): string {
  const text = lines.map((line, i) => `BT /F1 ${i === 0 ? 20 : 12} Tf 60 ${760 - i * 28} Td (${line}) Tj ET`).join('\n')
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let pdf = '%PDF-1.4\n'
  const offsets: number[] = []
  objects.forEach((body, i) => {
    offsets.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  pdf += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return `data:application/pdf;base64,${btoa(pdf)}`
}

// Una "foto" dibujada con SVG: el precinto del camión.
function demoPhoto(seal: string, plate: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
<rect width="640" height="420" fill="#cbd5e1"/><rect x="40" y="40" width="560" height="340" rx="16" fill="#94a3b8"/>
<rect x="250" y="150" width="140" height="90" rx="10" fill="#dc2626"/><circle cx="320" cy="195" r="22" fill="#fecaca"/>
<text x="320" y="290" font-family="Arial" font-size="28" text-anchor="middle" fill="#0f172a">Precinto ${seal}</text>
<text x="320" y="330" font-family="Arial" font-size="20" text-anchor="middle" fill="#1e293b">Camión ${plate}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function demoMicFiles(mic: string, plate: string, n: number, uploadedAt: string): Attachment[] {
  return [
    { id: `${mic}-pdf`, name: `${mic}.pdf`, kind: 'pdf', url: demoPdf([mic, 'Manifiesto Internacional de Carga', `Camion ${plate}`, 'Documento de prueba']), sizeKb: 2, uploadedAt },
    { id: `${mic}-foto`, name: `precinto-${mic}.jpg`, kind: 'image', url: demoPhoto(String(4500 + n), plate), sizeKb: 1, uploadedAt },
  ]
}

export function demoWaybillFiles(mic: string, crt: string, goods: string, uploadedAt: string): Attachment[] {
  return [
    { id: `${mic}-${crt}-pdf`, name: `${crt}.pdf`, kind: 'pdf', url: demoPdf([crt, 'Carta de Porte Internacional', `Viaja en el ${mic}`, `Mercaderia: ${goods.normalize('NFD').replace(/[̀-ͯ]/g, '')}`]), sizeKb: 2, uploadedAt },
  ]
}