// T1.2 — Utilidades de casillas
//
// Convención (ver types.ts): índice = fila * 8 + columna, a1 = 0, h8 = 63.

import type { Square } from './types'

const FILES = 'abcdefgh'
const RANKS = '12345678'

/** Columna de 0 (a) a 7 (h). Ej: fileOf(28) → 4 (e4 está en la columna e). */
export function fileOf(sq: Square): number {
  return sq % 8
}

/** Fila de 0 (fila 1) a 7 (fila 8). Ej: rankOf(28) → 3 (e4 está en la fila 4). */
export function rankOf(sq: Square): number {
  return Math.floor(sq / 8)
}

/** Construye la casilla a partir de columna y fila (0-7). Ej: makeSquare(4, 3) → 28. */
export function makeSquare(file: number, rank: number): Square {
  return rank * 8 + file
}

/** true si `sq` es un entero entre 0 y 63. */
export function isValidSquare(sq: number): boolean {
  return Number.isInteger(sq) && sq >= 0 && sq < 64
}

/**
 * La casilla desplazada `df` columnas y `dr` filas, o `null` si se sale del tablero.
 * Ej: offsetSquare(e4, 1, 2) → f6. Es la base de la generación de movimientos.
 */
export function offsetSquare(sq: Square, df: number, dr: number): Square | null {
  const f = fileOf(sq) + df
  const r = rankOf(sq) + dr
  if (f < 0 || f > 7 || r < 0 || r > 7) return null
  return makeSquare(f, r)
}

/** Nombre algebraico de la casilla. Ej: squareName(28) → 'e4'. */
export function squareName(sq: Square): string {
  return `${FILES[fileOf(sq)]}${RANKS[rankOf(sq)]}`
}

/**
 * Lo contrario de `squareName`. Ej: squareFromName('e4') → 28.
 * Devuelve `null` si el texto no es una casilla válida ('z9', 'e', 'e44', '').
 */
export function squareFromName(name: string): Square | null {
  if (name.length !== 2) return null
  const file = FILES.indexOf(name[0] ?? '')
  const rank = RANKS.indexOf(name[1] ?? '')
  if (file === -1 || rank === -1) return null
  return makeSquare(file, rank)
}
