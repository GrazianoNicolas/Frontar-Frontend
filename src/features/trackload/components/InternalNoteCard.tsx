import { useState } from 'react'
import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'

type InternalNoteCardProps = {
  note: string
  onSave: (note: string) => Promise<void>
}

// La nota de uso interno. Se escribe en un borrador y recién se guarda al tocar Guardar.
// El padre le pone key={note}: si la nota cambia afuera, el borrador arranca de nuevo.
export function InternalNoteCard({ note, onSave }: InternalNoteCardProps) {
  const [draft, setDraft] = useState(note)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const dirty = draft.trim() !== note

  async function handleSave() {
    setSaving(true)
    setError(undefined)
    try {
      await onSave(draft)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lock className="size-4 text-muted-foreground" />
          Descripción interna
        </CardTitle>
        <CardDescription>Sólo la ve el equipo. El cliente nunca la ve.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ej.: el chofer avisó que hay demora en el paso por nieve."
          aria-label="Descripción interna"
          rows={4}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          {dirty && (
            <Button variant="ghost" size="sm" onClick={() => setDraft(note)}>
              Descartar
            </Button>
          )}
          <Button size="sm" disabled={!dirty || saving} onClick={handleSave}>
            {saving ? 'Guardando…' : 'Guardar'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}