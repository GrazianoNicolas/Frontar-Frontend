import { useState } from 'react'
import { Flag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/features/auth'
import { CLOSURE_REASON_LIST, CLOSURE_REASONS } from '../constants'
import type { ClosureReason, CloseLoadInput } from '../types'

type CloseLoadDialogProps = {
  mic: string
  onClose: (input: CloseLoadInput) => Promise<void>
}

// "Finalizar": cerrar un viaje que no terminó con la entrega. Pide el motivo y una nota.
export function CloseLoadDialog({ mic, onClose }: CloseLoadDialogProps) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<ClosureReason>('incident')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()

  // "Anular" es como Borrar en Empresas: sólo el admin lo ve.
  const reasons = CLOSURE_REASON_LIST.filter((r) => !CLOSURE_REASONS[r].adminOnly || user?.role === 'admin')

  // Cada vez que se abre, arranca limpio.
  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      setReason('incident')
      setNote('')
      setError(undefined)
    }
  }

  async function handleConfirm() {
    if (note.trim().length < 5) {
      setError('Contá qué pasó: queda guardado en el historial.')
      return
    }
    setSaving(true)
    setError(undefined)
    try {
      await onClose({ reason, note })
      setOpen(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo finalizar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Flag />
        Finalizar
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Finalizar el {mic}</DialogTitle>
          <DialogDescription>
            Para cuando el viaje no termina con la entrega. Sale de Mis cargas y queda en el Historial con el motivo.
          </DialogDescription>
        </DialogHeader>

        <RadioGroup value={reason} onValueChange={(value) => setReason(value as ClosureReason)} className="gap-2">
          {reasons.map((value) => (
            <Label
              key={value}
              className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal has-data-checked:border-brand has-data-checked:bg-brand/5"
            >
              <RadioGroupItem value={value} className="mt-0.5" />
              <span className="grid gap-0.5">
                <span className="font-medium">{CLOSURE_REASONS[value].label}</span>
                <span className="text-sm text-muted-foreground">{CLOSURE_REASONS[value].description}</span>
              </span>
            </Label>
          ))}
        </RadioGroup>

        <div className="grid gap-2">
          <Label htmlFor="closure-note">Qué pasó</Label>
          <Textarea
            id="closure-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Ej.: chocó en la ruta 7 a la altura de Uspallata. La mercadería pasó a otro camión."
            rows={3}
            aria-invalid={error ? true : undefined}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button variant="destructive" disabled={saving} onClick={handleConfirm}>
            {saving ? 'Guardando…' : 'Finalizar viaje'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}