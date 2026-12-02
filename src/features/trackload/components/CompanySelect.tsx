import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Company } from '@/features/company'

type CompanySelectProps = {
  id: string
  companies: Company[]
  value: string | null // null = todavía no eligió
  onChange: (id: string | null) => void
  invalid?: boolean
}

// Un desplegable de empresas (de las que están cargadas en Empresas).
// La opción con value null hace de "Elegí…": Base UI la muestra mientras no haya otra elegida.
export function CompanySelect({ id, companies, value, onChange, invalid }: CompanySelectProps) {
  const items = [
    { value: null, label: 'Elegí una empresa' },
    ...companies.map((c) => ({ value: c.id, label: `${c.name} · ${c.city}` })),
  ]
  return (
    <Select items={items} value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full" aria-invalid={invalid || undefined}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value ?? 'none'} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}