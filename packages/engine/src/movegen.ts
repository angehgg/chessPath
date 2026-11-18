// Fase 2 — Movimientos pseudo-legales
//
// "Pseudo-legal" = respeta cómo se mueve cada pieza, pero todavía NO comprueba
// si el movimiento deja al propio rey en jaque. Eso se filtra en `legal.ts` (fase 3).

import { pieceAt } from './position'
import { offsetSquare } from './square'
import type { Move, Piece, Position, Square } from './types'

/** Un desplazamiento en el tablero: [columnas, filas]. */
type Delta = readonly [df: number, dr: number]

export const KNIGHT_JUMPS: readonly Delta[] = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
]

export const KING_STEPS: readonly Delta[] = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
]

/** true si en `sq` hay una pieza de color distinto al de `piece`. */
function isEnemy(pos: Position, sq: Square, piece: Piece): boolean {
  const other = pieceAt(pos, sq)
  return other !== null && other.color !== piece.color
}

/** Piezas que dan un solo salto (caballo, rey): casilla vacía o con pieza rival. */
function stepMoves(pos: Position, from: Square, piece: Piece, deltas: readonly Delta[]): Move[] {
  const moves: Move[] = []
  for (const [df, dr] of deltas) {
    const to = offsetSquare(from, df, dr)
    if (to === null) continue
    if (pieceAt(pos, to) === null || isEnemy(pos, to, piece)) moves.push({ from, to })
  }
  return moves
}

/**
 * Movimientos pseudo-legales de la pieza que hay en `from`.
 * Devuelve `[]` si la casilla está vacía o la pieza no es del bando al que le toca.
 */
export function pseudoLegalMovesFrom(pos: Position, from: Square): Move[] {
  const piece = pieceAt(pos, from)
  if (piece === null || piece.color !== pos.turn) return []
  switch (piece.type) {
    case 'n':
      return stepMoves(pos, from, piece, KNIGHT_JUMPS)
    case 'k':
      return stepMoves(pos, from, piece, KING_STEPS)
    default:
      return []
  }
}

/** Todos los movimientos pseudo-legales del bando al que le toca. */
export function pseudoLegalMoves(pos: Position): Move[] {
  const moves: Move[] = []
  for (let sq = 0; sq < 64; sq++) moves.push(...pseudoLegalMovesFrom(pos, sq))
  return moves
}
