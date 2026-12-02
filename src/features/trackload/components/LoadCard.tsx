import { ArrowRight, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Load } from '../types'
import { NextStepButton } from './NextStepButton'
import { NextStepText } from './NextStepText'
import { StatusBadge } from './StatusBadge'

type LoadCardProps = {
  load: Load
  selected?: boolean
  onToggle?: () => void // si no viene, la tarjeta no tiene check
  onAdvance?: () => Promise<void> // si viene, el pie muestra el próximo paso y "Siguiente" en vez de "Ver operación"
}

export function LoadCard({ load, selected = false, onToggle, onAdvance }: LoadCardProps) {
  const { mic, company, origin, destination, location, status, crts, products, nextStep } = load

  return (
    <Card className={cn('transition-colors hover:border-blue-300', selected && 'border-brand/40 bg-brand/5')}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-bold">
          {onToggle && <Checkbox aria-label={`Seleccionar ${mic}`} checked={selected} onCheckedChange={onToggle} />}
          <Link to={`/loads/${load.id}`} className="hover:underline">
            {mic}
          </Link>
        </CardTitle>
        <CardDescription>{company}</CardDescription>
        <CardAction>
          <StatusBadge status={status} />
        </CardAction>
      </CardHeader>

      <CardContent className="grid gap-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{origin.country}</p>
            <p className="font-semibold">{origin.city}</p>
          </div>
          <ArrowRight className="mb-1 size-4 text-muted-foreground" />
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{destination.country}</p>
            <p className="font-semibold">{destination.city}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
          <MapPin className="size-4 text-teal-600" />
          {location}
        </div>

        <ul className="flex gap-2">
          {crts.map((crt) => (
            <li key={crt} className="flex-1">
              <Link
                to={`/loads/${load.id}/crt/${crt}`}
                className="block rounded-md border py-2 text-center text-sm text-muted-foreground transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                {crt}
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>

      {/* Para ver la operación se toca el número de MIC (o una CRT) */}
      {onAdvance ? (
        <CardFooter className="justify-between gap-3 border-t text-sm">
          <NextStepText step={nextStep} />
          {nextStep && <NextStepButton step={nextStep} onAdvance={onAdvance} />}
        </CardFooter>
      ) : (
        <CardFooter className="justify-between border-t text-xs">
          <span className="text-muted-foreground">
            {crts.length} CRT · {products} productos
          </span>
          <Link to={`/loads/${load.id}`} className="font-medium text-blue-700 hover:underline">
            Ver operación →
          </Link>
        </CardFooter>
      )}
    </Card>
  )
}