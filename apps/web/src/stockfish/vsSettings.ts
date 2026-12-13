// Opciones de la partida contra Stockfish (la ventana del engranaje).
//
// Se guardan en `localStorage`, así se recuerdan entre visitas. Si lo guardado
// está roto o le falta alguna opción (p. ej. una nueva), se usa la de por defecto.

import { useEffect, useState } from 'react'

export type VsSettings = {
  /** Poder volver a una jugada anterior y jugar desde ahí (deshacer). */
  allowTakeback: boolean
  /** Barra de evaluación junto al tablero. */
  evalBar: boolean
  /** Verificar cada jugada al hacerla (¿buena, imprecisión, error...?). */
  liveReview: boolean
  /** Evaluación y mejor jugada de la posición del tablero (flecha azul). */
  showBest: boolean
}

export const DEFAULT_SETTINGS: VsSettings = {
  allowTakeback: true,
  evalBar: false,
  liveReview: false,
  showBest: false,
}

const KEY = 'chesspath.vsSettings'

function load(): VsSettings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    const out = { ...DEFAULT_SETTINGS }
    if (typeof saved === 'object' && saved !== null) {
      // Solo copiamos las claves que conocemos y que son booleanos.
      for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof VsSettings)[]) {
        const value = (saved as Record<string, unknown>)[key]
        if (typeof value === 'boolean') out[key] = value
      }
    }
    return out
  } catch {
    return { ...DEFAULT_SETTINGS } // JSON roto o localStorage bloqueado
  }
}

/** Las opciones y una función para cambiar una. */
export function useVsSettings() {
  const [settings, setSettings] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
      // Modo privado o sin espacio: las opciones duran solo esta visita.
    }
  }, [settings])

  function update<K extends keyof VsSettings>(key: K, value: VsSettings[K]) {
    setSettings((s) => ({ ...s, [key]: value }))
  }

  return [settings, update] as const
}
