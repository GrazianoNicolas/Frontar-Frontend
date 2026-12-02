import { useRef, useState } from 'react'
import { FileText, Image, Paperclip, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/shared/components/IconButton'
import { fileProblem, formatSize } from '../utils/files'

type FilePickerProps = {
  label: string // "Archivos del MIC", "Archivos de la CRT 1"
  files: File[]
  onChange: (files: File[]) => void
}

// Elegir archivos para subir después. No sube nada: sólo guarda los File en el borrador.
// Revisa el tipo y el tamaño al elegir, así no te enterás recién al guardar.
export function FilePicker({ label, files, onChange }: FilePickerProps) {
  const input = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<string[]>([])

  function handlePick(list: FileList | null) {
    const picked = Array.from(list ?? []) // FileList no es un array: no tiene filter ni map
    setErrors(picked.map(fileProblem).filter((problem) => problem !== null))
    onChange([...files, ...picked.filter((file) => fileProblem(file) === null)])
    if (input.current) input.current.value = '' // para poder elegir el mismo archivo otra vez
  }

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()}>
          <Paperclip />
          Adjuntar
        </Button>
        <span className="text-sm text-muted-foreground">Imágenes o PDF, hasta 1 MB cada uno.</span>
        <input
          ref={input}
          type="file"
          multiple
          accept="image/*,application/pdf"
          className="hidden"
          aria-label={label}
          onChange={(event) => handlePick(event.target.files)}
        />
      </div>
      {errors.map((error) => (
        <p key={error} className="text-sm text-red-600">
          {error}
        </p>
      ))}
      {files.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={label}>
          {files.map((file, i) => {
            const Icon = file.type === 'application/pdf' ? FileText : Image
            return (
              // name + i: el mismo archivo puede estar dos veces y no tiene id hasta que se sube
              <li
                key={`${file.name}-${i}`}
                className="flex items-center gap-2 rounded-lg border bg-muted/40 py-1 pr-1 pl-2 text-sm"
              >
                <Icon className="size-4 shrink-0 text-muted-foreground" />
                <span className="max-w-48 truncate">{file.name}</span>
                <span className="text-muted-foreground">{formatSize(file.size)}</span>
                <IconButton
                  label={`Quitar ${file.name}`}
                  size="icon-sm"
                  onClick={() => onChange(files.filter((_, j) => j !== i))}
                >
                  <X />
                </IconButton>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}