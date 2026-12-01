import { Download } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { Attachment } from '../types'

type AttachmentViewerProps = {
  file: Attachment | null // null = cerrado
  src: string // la dirección para mostrarlo (ver utils/fileUrl)
  onClose: () => void
}

// Muestra el archivo en una ventana grande: la imagen tal cual, o el PDF con el visor del navegador.
export function AttachmentViewer({ file, src, onClose }: AttachmentViewerProps) {
  return (
    <Dialog
      open={file !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="grid max-h-[90vh] grid-rows-[auto_1fr] sm:max-w-4xl">
        <DialogHeader className="flex-row items-center justify-between gap-3 pr-8">
          <DialogTitle className="truncate">{file?.name}</DialogTitle>
          {file && (
            <a href={file.url} download={file.name} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              <Download />
              Descargar
            </a>
          )}
        </DialogHeader>
        {file?.kind === 'image' && (
          <img src={src} alt={file.name} className="max-h-[75vh] w-full rounded-lg bg-muted object-contain" />
        )}
        {file?.kind === 'pdf' && (
          <iframe src={src} title={file.name} className="h-[75vh] w-full rounded-lg border bg-muted" />
        )}
      </DialogContent>
    </Dialog>
  )
}