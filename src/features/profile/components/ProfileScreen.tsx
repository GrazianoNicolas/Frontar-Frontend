import { useAuth } from '@/features/auth'
import type { User } from '@/features/auth'
import { useProfileForm } from '../hooks/useProfileForm'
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
  const { values, errors, setField } = useProfileForm(user)

  if (!values) {
    return <p className="text-muted-foreground">Cargando perfil…</p>
  }

    return (
    <div className="mx-auto w-full max-w-3xl">
      <ProfileForm
        values={values}
        errors={errors}
        setField={setField}
        role={user.role}
        loginEmail={user.email}
      />
    </div>
  )
}