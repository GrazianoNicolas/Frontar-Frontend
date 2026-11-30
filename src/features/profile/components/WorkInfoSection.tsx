import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FormField } from '@/shared/components/FormField'
import { ROLE_LABELS, USER_TYPES } from '../constants'
import type { SectionProps } from './PersonalInfoSection'
import { ProfileSection } from './ProfileSection'
import { ProfileTextField } from './ProfileTextField'

type WorkInfoSectionProps = SectionProps & {
  role: string
}

export function WorkInfoSection({ values, errors, setField, role }: WorkInfoSectionProps) {
  const fields = { values, errors, setField }

  return (
    <ProfileSection title="Información laboral">
      <ProfileTextField
        name="position"
        label="Puesto / cargo"
        placeholder="Ej. Coordinador de transporte"
        autoComplete="organization-title"
        {...fields}
      />
      <ProfileTextField name="company" label="Empresa" autoComplete="organization" {...fields} />

      <FormField id="userType" label="Tipo de usuario">
        <Select
          items={USER_TYPES}
          value={values.userType}
          onValueChange={(value) => {
            if (value) setField('userType', value)
          }}
        >
          <SelectTrigger id="userType" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {USER_TYPES.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField id="role" label="Rol de acceso" hint="Se administra en Usuarios y permisos.">
        <Input id="role" value={ROLE_LABELS[role] ?? role} readOnly disabled />
      </FormField>
       <ProfileTextField name="licenseNumber" label="Matrícula / legajo" {...fields} />
    </ProfileSection>
  )
}