import type { SectionProps } from './PersonalInfoSection'
import { ProfileSection } from './ProfileSection'
import { ProfileTextField } from './ProfileTextField'

type ContactSectionProps = SectionProps & {
  loginEmail: string
}

export function ContactSection({ values, errors, setField, loginEmail }: ContactSectionProps) {
  const fields = { values, errors, setField }

  return (
    <ProfileSection title="Contacto">
      <ProfileTextField
        name="contactEmail"
        label="Correo electrónico"
        type="email"
        required
        autoComplete="email"
        {...fields}
      />
      <ProfileTextField
        name="phone"
        label="Teléfono"
        type="tel"
        placeholder="Ej. +54 9 261 555 1234"
        autoComplete="tel"
        {...fields}
      />
      <p className="text-sm text-muted-foreground sm:col-span-2">
        Correo de acceso: {loginEmail}. El correo de contacto puede ser distinto.
      </p>
    </ProfileSection>
  )
}