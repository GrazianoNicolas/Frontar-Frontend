import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { FormField } from '@/shared/components/FormField'
import type { SetField } from '../hooks/useProfileForm'
import type { Profile, ProfileErrors } from '../types'

type TextFieldName =
  | 'firstName'
  | 'lastName'
  | 'birthDate'
  | 'documentNumber'
  | 'position'
  | 'company'
  | 'contactEmail'
  | 'phone'
  | 'licenseNumber'

type ProfileTextFieldProps = Omit<ComponentProps<typeof Input>, 'name' | 'value' | 'onChange'> & {
  name: TextFieldName
  label: string
  hint?: string
  wide?: boolean // ocupa las dos columnas
  values: Profile
  errors: ProfileErrors
  setField: SetField
}

export function ProfileTextField({
  name,
  label,
  hint,
  wide,
  required,
  values,
  errors,
  setField,
  className,
  ...inputProps
}: ProfileTextFieldProps) {
  const error = errors[name]

  return (
    <FormField
      id={name}
      label={label}
      error={error}
      required={required}
      hint={hint}
      className={wide ? 'sm:col-span-2' : undefined}
    >
      <Input
        id={name}
        name={name}
        value={values[name]}
        onChange={(event) => setField(name, event.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className={className}
        {...inputProps}
      />
    </FormField>
  )
}