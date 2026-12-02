import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

type Option<T extends string> = { value: T; label: string }

type FilterSelectProps<T extends string> = {
  label: string // para el lector de pantalla: "País"
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
  className?: string
}

// Un desplegable de filtro. Es genérico (<T>) para que el de tipo sólo acepte tipos de empresa.
export function FilterSelect<T extends string>({ label, value, options, onChange, className }: FilterSelectProps<T>) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next)
      }}
    >
      <SelectTrigger className={cn('w-full bg-background', className)} aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}