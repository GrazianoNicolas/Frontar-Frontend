import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { USER_TYPES } from '../constants'
import type { Profile } from '../types'
import { initials } from '../utils/initials'
import { readPhoto } from '../utils/readPhoto'

type ProfileCardProps = {
  profile: Profile
  onPhotoChange: (photo: string | null) => void
}

export function ProfileCard({ profile, onPhotoChange }: ProfileCardProps) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [photoError, setPhotoError] = useState('')

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || 'Sin nombre'
  const userType = USER_TYPES.find((option) => option.value === profile.userType)?.label

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // así se puede volver a elegir el mismo archivo
    if (!file) return

    try {
      onPhotoChange(await readPhoto(file))
      setPhotoError('')
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'No se pudo usar esa foto')
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 text-center">
        <Avatar className="size-24">
          {profile.photo && <AvatarImage src={profile.photo} alt={fullName} />}
          <AvatarFallback className="bg-brand/10 text-2xl font-semibold text-brand">
            {initials(profile.firstName, profile.lastName)}
          </AvatarFallback>
        </Avatar>

        <div className="grid gap-1">
          <p className="text-lg font-semibold">{fullName}</p>
          <p className="text-sm text-muted-foreground">{userType}</p>
          <p className="text-sm text-muted-foreground">{profile.company || 'Completá tu empresa'}</p>
        </div>

        <div className="grid w-full gap-2">
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFile}
          />
          <Button variant="outline" onClick={() => fileInput.current?.click()}>
            Cambiar foto
          </Button>
          <Button
            variant="outline"
            disabled={!profile.photo}
            onClick={() => {
              onPhotoChange(null)
              setPhotoError('')
            }}
          >
            Quitar foto
          </Button>
        </div>

        {photoError ? (
          <p className="text-sm text-red-600">{photoError}</p>
        ) : (
          <p className="text-xs text-muted-foreground">
            JPG, PNG o WebP · Hasta 1 MB.
            <br />
            Guardá los cambios para aplicar la foto.
          </p>
        )}
      </CardContent>
    </Card>
  )
}