// Detección de la apertura durante una partida.
//
// Para cada media jugada (ply) guardamos en un array: el hash de la posición, la
// apertura vigente, si estamos en teoría y desde cuándo hemos salido (o vuelto).
// Navegar por la partida es leer ese array; jugar añade al final; jugar una
// variante desde una jugada anterior trunca y recalcula solo desde ahí.
//
// Reglas:
// - Si la posición tiene nombre en la base, pasa a ser la apertura vigente; si no,
//   se hereda la de la posición anterior.
// - La primera posición que no es de teoría marca «fuera de teoría desde la jugada X».
// - Si después se llega a una posición de teoría (por otro orden de jugadas), se
//   indica la vuelta por transposición.

import {
  hashPosition,
  type Move,
  type Position,
  updateHash,
  type ZobristKey,
} from '@chesspath/engine'
import type { OpeningName, OpeningProvider } from './provider'

export type PlyInfo = {
  /** Hash de la posición tras `ply` medias jugadas (0 = la inicial). */
  readonly key: ZobristKey
  /** Apertura vigente: la de esta posición o la última con nombre. */
  readonly opening: OpeningName | null
  /** true si ESTA posición tiene nombre propio en la base. */
  readonly named: boolean
  readonly inTheory: boolean
  /** Fuera de teoría: ply de la primera posición fuera (del tramo actual). */
  readonly outSince: number | null
  /** De vuelta en teoría tras haber salido: ply en que se volvió a entrar. */
  readonly reenteredAt: number | null
}

/** Lo mínimo de cada jugada del historial (encaja con `HistoryEntry` del motor). */
export type DetectionEntry = { readonly move: Move; readonly position: Position }

export type Detection = {
  readonly initial: Position
  /** El historial con el que se calculó (para saber qué parte se puede reutilizar). */
  readonly entries: readonly DetectionEntry[]
  /** plies[i]: tras i medias jugadas. Siempre entries.length + 1 elementos. */
  readonly plies: readonly PlyInfo[]
}

function infoFor(
  provider: OpeningProvider,
  key: ZobristKey,
  prev: PlyInfo | null,
  ply: number,
): PlyInfo {
  const name = provider.nameAt(key)
  const inTheory = provider.inTheory(key)
  const wasOut = prev !== null && !prev.inTheory
  return {
    key,
    opening: name ?? prev?.opening ?? null,
    named: name !== null,
    inTheory,
    // Sale ahora (la anterior era teoría) o sigue fuera (se conserva desde cuándo).
    outSince: inTheory ? null : wasOut ? prev.outSince : ply,
    // Vuelve ahora (la anterior estaba fuera) o sigue dentro tras haber vuelto.
    reenteredAt: !inTheory ? null : wasOut ? ply : (prev?.reenteredAt ?? null),
  }
}

/**
 * Calcula (o actualiza) la detección para `initial` + `entries`.
 * Si se pasa `previous`, reutiliza la parte común: las jugadas iguales (misma entrada
 * del historial, que es inmutable) del principio no se recalculan.
 */
export function detect(
  provider: OpeningProvider,
  initial: Position,
  entries: readonly DetectionEntry[],
  previous: Detection | null = null,
): Detection {
  // ¿Cuántas jugadas del principio coinciden con el cálculo anterior?
  let common = 0
  if (previous && previous.initial === initial) {
    const max = Math.min(previous.entries.length, entries.length)
    while (common < max && previous.entries[common] === entries[common]) common++
  }

  const plies: PlyInfo[] =
    previous && previous.initial === initial
      ? previous.plies.slice(0, common + 1)
      : [infoFor(provider, hashPosition(initial), null, 0)]

  // Hacia delante desde la última reutilizada, con el hash incremental.
  for (let i = plies.length - 1; i < entries.length; i++) {
    const before = i === 0 ? initial : entries[i - 1]!.position
    const entry = entries[i]!
    const key = updateHash(plies[i]!.key, before, entry.move, entry.position)
    plies.push(infoFor(provider, key, plies[i]!, i + 1))
  }

  return { initial, entries, plies }
}
