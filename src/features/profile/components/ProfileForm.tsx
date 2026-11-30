import type { FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { ContactSection } from './ContactSection'
import { PersonalInfoSection } from './PersonalInfoSection'
import type { SectionProps } from './PersonalInfoSection'
import { WorkInfoSection } from './WorkInfoSection'
import { PasswordSection } from './PasswordSection'

type ProfileFormProps = SectionProps & {
  role: string
  loginEmail: string
  saving: boolean
  isDirty: boolean
  message: string
  onSubmit: (event: FormEvent) => void
}

export function ProfileForm({
  values,
  errors,
  setField,
  role,
  loginEmail,
  saving,
  isDirty,
  message,
  onSubmit,
}: ProfileFormProps) {
  const fields = { values, errors, setField }

  return (
    <Card>
      <CardContent className="grid gap-8">
        <form onSubmit={onSubmit} noValidate className="grid gap-8">
          <PersonalInfoSection {...fields} />
          <Separator />
          <WorkInfoSection {...fields} role={role} />
          <Separator />
          <ContactSection {...fields} loginEmail={loginEmail} />
          <Separator />

          <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
            <p role="status" className="text-sm text-muted-foreground">
              {message}
            </p>
            <Button
              type="submit"
              disabled={!isDirty || saving}
              className="bg-brand text-white hover:bg-brand/90"
            >
              {saving && <Loader2 className="animate-spin" />}
              {saving ? 'Guardando…' : 'Guardar cambios'}
            </Button>
          </div>
        </form>

       <Separator />
        <PasswordSection />

      </CardContent>
    </Card>
  )
}