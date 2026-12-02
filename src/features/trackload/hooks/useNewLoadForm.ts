import { useState } from 'react'
import { useCompanies } from '@/features/company'
import { addAttachment, createLoad } from '../api/loadsService'
import type { LoadDetail } from '../types'
import {
  emptyDraft,
  NEW_ITEM,
  toNewLoad,
  validateNewLoad,
  type DraftFields,
  type DraftItem,
  type DraftList,
  type FormErrors,
  type NewLoadDraft,
} from '../utils/newLoadDraft'

// El formulario de Nueva carga: el borrador, sus errores, y cómo cambiar campos y listas.
export function useNewLoadForm() {
  const { companies } = useCompanies()
  const [draft, setDraft] = useState<NewLoadDraft>(emptyDraft)
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState<string>()

  // Al corregir un dato, se borra su error (los demás quedan hasta que vuelvas a guardar).
  function clearError(path: string) {
    setErrors((prev) => ({ ...prev, [path]: undefined }))
  }

  // Igual que setField en Mi perfil: K es el nombre del campo, y value tiene que ser de su tipo.
  function setField<K extends keyof DraftFields>(field: K, value: DraftFields[K]) {
    setDraft((prev) => ({ ...prev, [field]: value }))
    clearError(field)
  }

  // ---- Las dos listas (aduanas y CRT) se manejan con las mismas tres funciones ----

  function addItem<L extends DraftList>(list: L) {
    setDraft((prev) => ({ ...prev, [list]: [...prev[list], NEW_ITEM[list]()] }))
    clearError(list)
  }

  function updateItem<L extends DraftList>(list: L, key: string, change: Partial<DraftItem<L>>) {
    setDraft((prev) => ({
      ...prev,
      [list]: (prev[list] as DraftItem<L>[]).map((item) => (item.key === key ? { ...item, ...change } : item)),
    }))
    for (const field of Object.keys(change)) clearError(`${list}.${key}.${field}`)
  }

  function removeItem(list: DraftList, key: string) {
    setDraft((prev) => ({ ...prev, [list]: (prev[list] as { key: string }[]).filter((item) => item.key !== key) }))
  }

  // Valida en el front (para avisar rápido) y después manda. El servidor igual vuelve a validar.
  // Primero se crea el MIC (para tener su id) y después se suben los archivos, de a uno,
  // igual que cuando los subís desde el MIC. `failed` son los que no se pudieron subir.
  async function submit(): Promise<{ load: LoadDetail; failed: string[] } | null> {
    const found = validateNewLoad(draft)
    setErrors(found)
    setServerError(undefined)
    if (Object.keys(found).length > 0) return null

    setSaving(true)
    try {
      const load = await createLoad(toNewLoad(draft, companies))
      const uploads = [
        ...draft.files.map((file) => ({ waybill: null, file })),
        ...draft.waybills.flatMap((w) => w.files.map((file) => ({ waybill: w.number.trim().toUpperCase(), file }))),
      ]
      const failed: string[] = []
      for (const { waybill, file } of uploads) {
        try {
          await addAttachment(load.id, waybill, file)
        } catch {
          failed.push(file.name)
        }
      }
      return { load, failed }
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'No se pudo crear la carga')
      return null
    } finally {
      setSaving(false)
    }
  }

  const active = companies.filter((c) => c.active)
  return {
    draft,
    errors,
    saving,
    serverError,
    carriers: active.filter((c) => c.type === 'carrier'),
    shippers: active.filter((c) => c.type === 'shipper'),
    setField,
    addItem,
    updateItem,
    removeItem,
    submit,
  }
}