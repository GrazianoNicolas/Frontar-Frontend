import { useAuth } from '@/features/auth'
import type { User } from '@/features/auth'
import { useProfileForm } from '../hooks/useProfileForm'
import { ProfileCard } from './ProfileCard'
import { ProfileForm } from './ProfileForm'

export function ProfileScreen() {
  const { user } = useAuth()
  if (!user) return null

  return <ProfileContent key={user.id} user={user} />
}

type ProfileContentProps = {
  user: User
}

function ProfileContent({ user }: ProfileContentProps) {
  const { values, errors, saving, message, isDirty, setField, handleSubmit } = useProfileForm(user)

  if (!values) {
    return <p className="text-muted-foreground">Cargando perfil…</p>
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl items-start gap-6 lg:grid-cols-[16rem_1fr]">
      <div className="lg:sticky lg:top-6">
        <ProfileCard profile={values} onPhotoChange={(photo) => setField('photo', photo)} />
      </div>
      <ProfileForm
        values={values}
        errors={errors}
        setField={setField}
        role={user.role}
        loginEmail={user.email}
        saving={saving}
        isDirty={isDirty}
        message={message}
        onSubmit={handleSubmit}
      />
    </div>
  )
}