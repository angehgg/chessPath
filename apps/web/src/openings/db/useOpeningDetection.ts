// Hook: detecta la apertura de una partida mientras se juega.
//
// Carga la base (una vez para toda la app) y mantiene la detección al día. Cuando
// cambia el historial, `detect` reutiliza el cálculo anterior: solo recalcula desde
// la primera jugada distinta (al jugar, solo la nueva; al jugar otra variante desde
// una jugada anterior, desde ahí).

import {
  applyMove,
  type Game,
  type HistoryEntry,
  moveToSan,
  type Position,
} from '@chesspath/engine'
import { useEffect, useMemo, useState } from 'react'
import { type Detection, detect } from './detect'
import { loadOpeningProvider } from './manifest'
import type { OpeningProvider } from './provider'

export type OpeningDetection = { detection: Detection; provider: OpeningProvider }

export function useOpeningDetection(game: Game): OpeningDetection | null {
  const [provider, setProvider] = useState<OpeningProvider | null>(null)

  useEffect(() => {
    let alive = true
    loadOpeningProvider()
      .then((p) => alive && setProvider(p))
      .catch(() => undefined) // sin base de aperturas, la partida sigue igual
    return () => {
      alive = false
    }
  }, [])

  // Solo las jugadas con reglas normales: en modo libre la posición puede no ser
  // de ajedrez (sin rey, etc.) y no tiene sentido buscar aperturas.
  const entries = useMemo(() => {
    const end = game.history.findIndex((e) => e.rules !== 'standard')
    return end < 0 ? game.history : game.history.slice(0, end)
  }, [game.history])

  // La última detección y con qué se calculó. Si cambia algo (el historial, la
  // posición inicial), se actualiza DURANTE el render a partir de la anterior: es el
  // patrón de React para «estado derivado del anterior», y así `detect` reutiliza
  // lo común en vez de empezar de cero.
  const [state, setState] = useState<{
    provider: OpeningProvider
    initial: Position
    entries: readonly HistoryEntry[]
    detection: Detection
  } | null>(null)

  let current = state
  if (
    provider !== null &&
    (state === null ||
      state.provider !== provider ||
      state.initial !== game.initial ||
      state.entries !== entries)
  ) {
    const previous = state?.provider === provider ? state.detection : null
    current = {
      provider,
      initial: game.initial,
      entries,
      detection: detect(provider, game.initial, entries, previous),
    }
    setState(current)
  }

  return useMemo(
    () => (current ? { detection: current.detection, provider: current.provider } : null),
    [current],
  )
}

/** «4.d3» / «6…d6»: número de jugada y SAN de la jugada que lleva a `ply`. */
export function moveLabel(ply: number, san: string): string {
  const number = Math.ceil(ply / 2)
  return `${number}${ply % 2 === 1 ? '.' : '…'}${san}`
}

export type Deviation = {
  /** Ply de la primera posición fuera de teoría. */
  ply: number
  /** La jugada que sacó de la teoría y la posición a la que llevó. */
  played: { san: string; position: Position }
  /** Las jugadas de teoría que había en la posición anterior (vacío = la teoría se acabó). */
  book: { san: string; position: Position }[]
}

/**
 * Si en `cursor` estamos fuera de teoría: dónde se salió, qué se jugó y qué decía la
 * teoría en ese momento. `null` si estamos en teoría (o no hay detección).
 */
export function deviationAt(
  { detection, provider }: OpeningDetection,
  history: readonly HistoryEntry[],
  cursor: number,
): Deviation | null {
  const info = detection.plies[cursor]
  if (!info || info.outSince === null || info.outSince === 0) return null
  const ply = info.outSince
  const before = ply === 1 ? detection.initial : history[ply - 2]!.position
  const entry = history[ply - 1]!
  const book = provider.bookMoves(before, detection.plies[ply - 1]!.key).map(({ move }) => ({
    san: moveToSan(before, move),
    position: applyMove(before, move),
  }))
  return { ply, played: { san: entry.san, position: entry.position }, book }
}
