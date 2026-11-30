import type {ReactNode} from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils'

type FormFieldProps={
    id:string,
    label:string,
    error?:string,
    required?: boolean
    hint?: string
    className?: string
    children:ReactNode
}

export function FormField({ id, label, error, required, hint, className, children }: FormFieldProps) {
  return (
    <div className={cn('grid content-start gap-2', className)}>
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-muted-foreground">*</span>}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="text-sm text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}