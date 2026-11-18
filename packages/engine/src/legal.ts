// T3.2 — Movimientos legales
//
// Un movimiento pseudo-legal es legal si, después de hacerlo, el rey propio
// no queda atacado. Para el enroque, además, el rey no puede estar en jaque
// ni pasar por una casilla atacada.

import { applyMove } from './apply'
import { isSquareAttacked } from './attacks'
import { castleSideOf, pseudoLegalMoves, pseudoLegalMovesFrom } from './movegen'
import { findKing, opponent, pieceAt } from './position'
import type { Color, Move, Position, Square } from './types'

/** true si el rey de `color` está atacado. Sin rey (modo libre) → false. */
export function isInCheck(pos: Position, color: Color = pos.turn): boolean {
  const king = findKing(pos, color)
  return king !== null && isSquareAttacked(pos, king, opponent(color))
}

function isLegalPseudoMove(pos: Position, move: Move): boolean {
  const mover = pieceAt(pos, move.from)
  if (mover === null) return false

  const castle = castleSideOf(pos, move)
  if (castle !== undefined) {
    if (isInCheck(pos, mover.color)) return false
    const enemy = opponent(mover.color)
    if (castle.kingPath.some((s) => isSquareAttacked(pos, s, enemy))) return false
  }

  return !isInCheck(applyMove(pos, move), mover.color)
}

/** Movimientos legales de la pieza en `from` (vacío si no es del bando al que le toca). */
export function legalMovesFrom(pos: Position, from: Square): Move[] {
  return pseudoLegalMovesFrom(pos, from).filter((m) => isLegalPseudoMove(pos, m))
}

/** Todos los movimientos legales del bando al que le toca. */
export function legalMoves(pos: Position): Move[] {
  return pseudoLegalMoves(pos).filter((m) => isLegalPseudoMove(pos, m))
}

/** true si dos movimientos son el mismo (origen, destino y promoción). */
export function sameMove(a: Move, b: Move): boolean {
  return a.from === b.from && a.to === b.to && a.promotion === b.promotion
}

/** true si `move` es legal en `pos`. */
export function isLegalMove(pos: Position, move: Move): boolean {
  return legalMovesFrom(pos, move.from).some((m) => sameMove(m, move))
}
