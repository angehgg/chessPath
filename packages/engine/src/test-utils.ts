// Ayudas compartidas por los tests (no se exportan desde index.ts).

import { squareFromName, squareName } from './square'
import type { Move, Square } from './types'

/** 'e4' → 28. Lanza si el nombre no es válido. */
export function sq(name: string): Square {
  const s = squareFromName(name)
  if (s === null) throw new Error(`casilla inválida en el test: ${name}`)
  return s
}

/** Movimiento → 'e2e4' / 'e7e8q' (formato UCI). */
export function uci(move: Move): string {
  return `${squareName(move.from)}${squareName(move.to)}${move.promotion ?? ''}`
}

/** 'e2e4' / 'e7e8q' → movimiento. */
export function fromUci(text: string): Move {
  const promotion = text[4]
  const base = { from: sq(text.slice(0, 2)), to: sq(text.slice(2, 4)) }
  if (promotion === 'q' || promotion === 'r' || promotion === 'b' || promotion === 'n') {
    return { ...base, promotion }
  }
  return base
}

/** Lista de movimientos → lista UCI ordenada (para comparar sin depender del orden). */
export function uciList(moves: readonly Move[]): string[] {
  return moves.map(uci).sort()
}
