import { MAX_PHOTO_BYTES, PHOTO_TYPES } from '../constants'

// Convierte el archivo en un texto (data URL) que se puede guardar y usar como src.
export function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!PHOTO_TYPES.includes(file.type)) {
      reject(new Error('Usá una imagen JPG, PNG o WebP'))
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      reject(new Error('La foto pesa más de 1 MB'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'))
    reader.readAsDataURL(file)
  })
}