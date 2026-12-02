import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth'
import {
  addAttachment,
  closeLoad,
  getLoad,
  advanceLoad,
  removeAttachment,
  saveInternalNote,
  setWaybillsStatus,
} from '../api/loadsService'
import type { CloseLoadInput, LoadDetail, LoadStatus } from '../types'

type Result = {
  id?: string
  load?: LoadDetail
  error?: string
}

// Un MIC completo, con sus CRT. Igual que useCompany: guardamos el id de la respuesta
// para no mostrar el MIC anterior mientras llega el nuevo.
export function useLoad(id: string) {
  const { user } = useAuth()
  const [result, setResult] = useState<Result>({})

  useEffect(() => {
    let active = true

    getLoad(id)
      .then((load) => {
        if (active) setResult({ id, load })
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'No se pudo traer la carga'
        if (active) setResult({ id, error: message })
      })

    return () => {
      active = false
    }
  }, [id])

  async function changeWaybillsStatus(numbers: string[], status: LoadStatus) {
    setResult({ id, load: await setWaybillsStatus(id, numbers, status) })
  }

  // `waybill` = null es el MIC; si no, el número de CRT.
  async function saveNote(waybill: string | null, note: string) {
    setResult({ id, load: await saveInternalNote(id, waybill, note) })
  }

  async function addFile(waybill: string | null, file: File) {
    setResult({ id, load: await addAttachment(id, waybill, file) })
  }

  async function removeFile(waybill: string | null, fileId: string) {
    setResult({ id, load: await removeAttachment(id, waybill, fileId) })
  }

  // "Siguiente": ingreso o egreso de la aduana que sigue, o la entrega. La hora la pone el servidor.
  async function advance() {
    setResult({ id, load: await advanceLoad(id) })
  }

  // "Finalizar": cierra el viaje con un motivo (anulada, incidente u otro).
  async function close(input: CloseLoadInput) {
    // useAuth puede dar null (sin sesión). Las rutas protegidas no te dejan llegar acá así, pero TypeScript no lo sabe.
    if (!user) throw new Error('Tenés que iniciar sesión.')
    setResult({ id, load: await closeLoad(user, id, input) })
  }

  const ready = result.id === id
  return {
    load: ready ? result.load : undefined,
    loading: !ready,
    error: ready ? result.error : undefined,
    changeWaybillsStatus,
    saveNote,
    addFile,
    removeFile,
    advance,
    close,
  }
}
