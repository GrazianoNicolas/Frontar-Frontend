import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FormField } from '@/shared/components/FormField'
import { DOCUMENT_TYPES } from '../constants'
import type { SetField } from '../hooks/useProfileForm'
import type { Profile, ProfileErrors } from '../types'
import { ProfileSection } from './ProfileSection'
import { ProfileTextField } from './ProfileTextField'

export type SectionProps = {
  values: Profile
  errors: ProfileErrors
  setField: SetField
}

export function PersonalInfoSection({ values, errors, setField }: SectionProps) {
  const fields = { values, errors, setField }

  return (
    <ProfileSection title="Datos personales">
      <ProfileTextField name="firstName" label="Nombre" required autoComplete="given-name" {...fields} />
      <ProfileTextField name="lastName" label="Apellido" required autoComplete="family-name" {...fields} />
      <ProfileTextField name="birthDate" label="Fecha de nacimiento" type="date" {...fields} />

        <FormField id="documentType" label="Tipo de documento">
        <Select
          items={DOCUMENT_TYPES}
          value={values.documentType}
          onValueChange={(value) => {
            if (value) setField('documentType', value)
          }}
        >
          <SelectTrigger id="documentType" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DOCUMENT_TYPES.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      
      <ProfileTextField
        name="documentNumber"
        label="Número de documento"
        inputMode={values.documentType === 'passport' ? 'text' : 'numeric'}
        wide
        {...fields}
      />
    </ProfileSection>
  )
}