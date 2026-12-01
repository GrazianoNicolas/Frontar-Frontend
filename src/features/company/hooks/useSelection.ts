import { useState } from 'react'

// Qué filas tiene tildadas el usuario. Guardamos sólo los ids, no los objetos:
// si la lista se vuelve a pedir, los ids siguen sirviendo.
export function useSelection() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  // Tilda o destilda todos los ids que le pases (por ejemplo, los de la página que ves).
  function setMany(ids: string[], checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev)
      for (const id of ids) {
        if (checked) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }

  function clear() {
    setSelected(new Set())
  }

  return { selected, isSelected: (id: string) => selected.has(id), toggle, setMany, clear }
}

export type Selection = ReturnType<typeof useSelection>