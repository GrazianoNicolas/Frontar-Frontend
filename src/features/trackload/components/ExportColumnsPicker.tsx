import { Columns3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ALL_COLUMN_KEYS, EXPORT_COLUMNS, REQUIRED_COLUMN, type ExportColumnKey } from '../utils/exportColumns'

type ExportColumnsPickerProps = {
  value: ExportColumnKey[]
  onChange: (value: ExportColumnKey[]) => void
}

// Un botón "Columnas" que abre una lista de checkboxes: lo tildado es lo que sale en la hoja "Viajes".
// Es un Popover y no un menú: un menú se cierra a cada toque, y acá querés tildar varias seguidas.
export function ExportColumnsPicker({ value, onChange }: ExportColumnsPickerProps) {
  const count = EXPORT_COLUMNS.filter((column) => column.key === REQUIRED_COLUMN || value.includes(column.key)).length
  const allChecked = count === EXPORT_COLUMNS.length

  function toggle(key: ExportColumnKey) {
    onChange(
      value.includes(key)
        ? value.filter((k) => k !== key)
        : ALL_COLUMN_KEYS.filter((k) => k === key || value.includes(k)),
    )
  }

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        <Columns3 />
        Columnas ({count}/{EXPORT_COLUMNS.length})
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <fieldset className="grid gap-3">
          <legend className="mb-1 text-sm font-medium">Columnas del Excel</legend>
          <Label className="font-normal">
            <Checkbox checked={allChecked} onCheckedChange={() => onChange(allChecked ? [] : ALL_COLUMN_KEYS)} />
            Todas
          </Label>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-3">
            {EXPORT_COLUMNS.map((column) => {
              const required = column.key === REQUIRED_COLUMN
              return (
                <Label key={column.key} className="font-normal">
                  <Checkbox
                    checked={required || value.includes(column.key)}
                    disabled={required}
                    onCheckedChange={() => toggle(column.key)}
                  />
                  {column.header}
                </Label>
              )
            })}
          </div>
          <p className="text-xs text-muted-foreground">El MIC sale siempre. Se recuerda para la próxima vez.</p>
        </fieldset>
      </PopoverContent>
    </Popover>
  )
}