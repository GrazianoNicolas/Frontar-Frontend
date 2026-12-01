import { useRef, useState } from 'react'
import { FileText, Image, Paperclip, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { IconButton } from '@/shared/components/IconButton'
import type { Attachment } from '../types'
import { openableUrl, releaseUrl } from '../utils/fileUrl'
import { formatDate } from '../utils/format'
import { AttachmentViewer } from './AttachmentViewer'

type AttachmentsCardProps = {
  files: Attachment[]
  onAdd: (file: File) => Promise<void>
  onRemove: (fileId: string) => Promise<void>
}

// Los archivos del MIC o de una CRT: tocás uno y se abre; con el tacho lo borrás.
export function AttachmentsCard({ files, onAdd, onRemove }: AttachmentsCardProps) {
  const input = useRef<HTMLInputElement>(null)
  const [viewing, setViewing] = useState<{ file: Attachment; src: string } | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string>()

  // Armamos la dirección al abrir (en el click, no al dibujar) y la liberamos al cerrar.
  function openFile(file: Attachment) {
    setViewing({ file, src: openableUrl(file.url) })
  }

  function closeFile() {
    if (viewing) releaseUrl(viewing.src)
    setViewing(null)
  }

  async function handleFile(file: File | undefined) {
    if (!file) return
    setUploading(true)
    setError(undefined)
    try {
      await onAdd(file)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo subir el archivo')
    } finally {
      setUploading(false)
      if (input.current) input.current.value = '' // para poder subir el mismo archivo otra vez
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Paperclip className="size-4 text-muted-foreground" />
          Archivos ({files.length})
        </CardTitle>
        <CardDescription>Imágenes o PDF, hasta 1 MB.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" disabled={uploading} onClick={() => input.current?.click()}>
            <Upload />
            {uploading ? 'Subiendo…' : 'Subir'}
          </Button>
          {/* El input de archivos real está escondido: lo abre el botón de arriba. */}
          <input
            ref={input}
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-2">
        {error && <p className="text-sm text-red-600">{error}</p>}
        {files.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no hay archivos.</p>
        ) : (
          <ul className="grid gap-2">
            {files.map((file) => (
              <li key={file.id} className="flex items-center gap-3 rounded-lg border p-2">
                <button
                  type="button"
                  onClick={() => openFile(file)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  {file.kind === 'image' ? (
                    <img src={file.url} alt="" className="size-10 shrink-0 rounded-md border object-cover" />
                  ) : (
                    <span className="grid size-10 shrink-0 place-items-center rounded-md bg-red-50 text-red-600">
                      <FileText className="size-5" />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium hover:underline">{file.name}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {file.kind === 'image' ? <Image className="size-3" /> : <FileText className="size-3" />}
                      {file.kind === 'image' ? 'Imagen' : 'PDF'} · {file.sizeKb} KB · {formatDate(file.uploadedAt)}
                    </span>
                  </span>
                </button>
                <IconButton
                  label="Borrar archivo"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => onRemove(file.id)}
                >
                  <Trash2 />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <AttachmentViewer file={viewing?.file ?? null} src={viewing?.src ?? ''} onClose={closeFile} />
    </Card>
  )
}