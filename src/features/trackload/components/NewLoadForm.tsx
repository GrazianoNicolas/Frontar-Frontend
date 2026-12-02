import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { FormField } from '@/shared/components/FormField'
import { useNewLoadForm } from '../hooks/useNewLoadForm'
import type { DraftFields } from '../utils/newLoadDraft'
import { CompanySelect } from './CompanySelect'
import { CustomsStopsFields } from './CustomsStopsFields'
import { FilePicker } from './FilePicker'
import { WaybillsFields } from './WaybillsFields'

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

// Los campos de texto del formulario: sólo los que guardan un string (los de empresa son string | null).
type TextField = { [K in keyof DraftFields]: DraftFields[K] extends string ? K : never }[keyof DraftFields]

// Nueva carga: un MIC con su recorrido, su camión, sus aduanas y sus CRT, todo de una vez.
export function NewLoadForm() {
  const form = useNewLoadForm()
  const { draft, errors } = form
  const navigate = useNavigate()
  // Si el MIC se creó pero algún archivo no subió: el MIC y la lista de los que fallaron.
  const [partial, setPartial] = useState<{ loadId: string; failed: string[] }>()

  // Ojo: es una función que devuelve JSX, no un componente (<Text />). Si fuera un componente definido
  // acá adentro, React lo vería como uno nuevo en cada render y el input perdería el foco en cada letra.
  function text(
    field: TextField,
    label: string,
    props: { type?: string; placeholder?: string; required?: boolean } = {},
  ) {
    const { required = true, ...inputProps } = props
    return (
      <FormField id={field} label={label} required={required} error={errors[field]}>
        <Input
          id={field}
          value={draft[field]}
          onChange={(event) => form.setField(field, event.target.value)}
          aria-invalid={errors[field] ? true : undefined}
          {...inputProps}
        />
      </FormField>
    )
  }

  function company(field: 'carrierId' | 'senderId' | 'receiverId', label: string, kind: 'carriers' | 'shippers') {
    return (
      <FormField id={field} label={label} required error={errors[field]}>
        <CompanySelect
          id={field}
          companies={form[kind]}
          value={draft[field]}
          onChange={(id) => form.setField(field, id)}
          invalid={Boolean(errors[field])}
        />
      </FormField>
    )
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const result = await form.submit()
    if (!result) return
    if (result.failed.length === 0)
      navigate(`/loads/${result.load.id}`) // al MIC recién creado
    else setPartial({ loadId: result.load.id, failed: result.failed })
  }

  const hasErrors = Object.values(errors).some(Boolean)

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5">
      <header className="grid gap-3">
        <Link to="/loads" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" />
          Mis cargas
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Nueva carga</h1>
          <p className="mt-1 text-sm text-muted-foreground">Cargá el MIC con sus aduanas y sus cartas de porte.</p>
        </div>
      </header>

      <Section
        title="MIC y recorrido"
        description="El número del manifiesto, de dónde sale, adónde va y por dónde cruza."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {text('mic', 'Número de MIC', { placeholder: 'MIC-1300' })}
          {text('location', 'Paso fronterizo', { placeholder: 'Paso Los Libertadores' })}
          {text('departedAt', 'Salida', { type: 'datetime-local' })}
          {text('expectedAtDestination', 'Llegada esperada a destino', { type: 'datetime-local' })}
          {text('originCity', 'Ciudad de origen', { placeholder: 'Mendoza' })}
          {text('originCountry', 'País de origen')}
          {text('destinationCity', 'Ciudad de destino', { placeholder: 'Santiago' })}
          {text('destinationCountry', 'País de destino', { placeholder: 'Chile' })}
        </div>
      </Section>

      <Section title="Empresas" description="Si falta alguna, cargala primero en Empresas.">
        <div className="grid gap-4 lg:grid-cols-3">
          {company('carrierId', 'Transportista', 'carriers')}
          {company('senderId', 'Remitente', 'shippers')}
          {company('receiverId', 'Destinatario', 'shippers')}
        </div>
      </Section>

      <Section title="Camión" description="El que figura en el MIC.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {text('plate', 'Patente del camión', { placeholder: 'AE 123 CD' })}
          {text('trailerPlate', 'Patente del semirremolque', { required: false })}
          {text('driver', 'Chofer')}
          {text('driverId', 'Documento del chofer', { required: false })}
        </div>
      </Section>

      <Section
        title="Archivos del MIC"
        description="El MIC escaneado, fotos del camión o del precinto. Se suben al crear la carga."
      >
        <FilePicker label="Archivos del MIC" files={draft.files} onChange={(files) => form.setField('files', files)} />
      </Section>

      <Section title="Aduanas" description="En el orden en que las pasa: primero la de salida, después la de entrada.">
        <CustomsStopsFields
          stops={draft.stops}
          errors={errors}
          onAdd={() => form.addItem('stops')}
          onChange={(key, change) => form.updateItem('stops', key, change)}
          onRemove={(key) => form.removeItem('stops', key)}
        />
      </Section>

      <Section title="Cartas de porte (CRT)" description="Una por cada envío que viaja en el camión.">
        <WaybillsFields
          waybills={draft.waybills}
          errors={errors}
          onAdd={() => form.addItem('waybills')}
          onChange={(key, change) => form.updateItem('waybills', key, change)}
          onRemove={(key) => form.removeItem('waybills', key)}
        />
      </Section>

      {partial && (
        <div role="alert" className="grid gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <p className="font-semibold">La carga se creó, pero estos archivos no se pudieron subir:</p>
          <p className="text-sm">{partial.failed.join(', ')}</p>
          <Link to={`/loads/${partial.loadId}`} className={buttonVariants({ variant: 'outline', className: 'w-fit' })}>
            Ir al MIC y subirlos de nuevo
          </Link>
        </div>
      )}

      <footer className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur lg:mx-0 lg:rounded-xl lg:border">
        {(hasErrors || form.serverError) && (
          <p className="mr-auto text-sm text-red-600">{form.serverError ?? 'Revisá los datos marcados en rojo.'}</p>
        )}
        <Link to="/loads" className={buttonVariants({ variant: 'ghost' })}>
          Cancelar
        </Link>
        <Button type="submit" disabled={form.saving || partial !== undefined}>
          {form.saving ? 'Creando…' : 'Crear carga'}
        </Button>
      </footer>
    </form>
  )
}