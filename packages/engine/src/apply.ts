// T2.5 — Aplicar un movimiento (de forma inmutable)
//
// `applyMove` NUNCA modifica la posición que recibe: devuelve una nueva.
// Así el historial puede guardar todas las posiciones sin que se "pisen".

import { castleSideOf, pawnDirection } from './movegen'
import { opponent, pieceAt } from './position'
import { fileOf, makeSquare, offsetSquare, rankOf } from './square'
import type { CastlingRights, Move, Piece, Position, Square } from './types'

/** true si el movimiento es una captura al paso. */
export function isEnPassant(pos: Position, move: Move): boolean {
  const piece = pieceAt(pos, move.from)
  return (
    piece !== null &&
    piece.type === 'p' &&
    move.to === pos.enPassant &&
    fileOf(move.from) !== fileOf(move.to) &&
    pieceAt(pos, move.to) === null
  )
}

/** Casilla de la pieza capturada al paso: detrás de la casilla de llegada. */
function enPassantVictimSquare(move: Move, mover: Piece): Square | null {
  return offsetSquare(move.to, 0, -pawnDirection(mover.color))
}

/** La pieza que captura este movimiento (incluida la captura al paso), o `null`. */
export function capturedPiece(pos: Position, move: Move): Piece | null {
  const mover = pieceAt(pos, move.from)
  if (mover !== null && isEnPassant(pos, move)) {
    const victim = enPassantVictimSquare(move, mover)
    return victim === null ? null : pieceAt(pos, victim)
  }
  return pieceAt(pos, move.to)
}

// Si algo sale o llega a estas casillas, se pierde el derecho de enroque correspondiente.
const RIGHTS_LOST_BY_SQUARE: ReadonlyArray<readonly [Square, keyof CastlingRights]> = [
  [4, 'whiteKingside'], // e1
  [4, 'whiteQueenside'],
  [7, 'whiteKingside'], // h1
  [0, 'whiteQueenside'], // a1
  [60, 'blackKingside'], // e8
  [60, 'blackQueenside'],
  [63, 'blackKingside'], // h8
  [56, 'blackQueenside'], // a8
]

/** Derechos de enroque tras mover algo de `from` a `to`. */
export function updateCastlingRights(
  rights: CastlingRights,
  from: Square,
  to: Square,
): CastlingRights {
  let next = rights
  for (const [square, right] of RIGHTS_LOST_BY_SQUARE) {
    if ((square === from || square === to) && next[right]) next = { ...next, [right]: false }
  }
  return next
}

/**
 * Aplica un movimiento según las reglas del ajedrez y devuelve la nueva posición.
 * Supone que el movimiento es (pseudo)legal; si no hay pieza en el origen, lanza un Error.
 */
export function applyMove(pos: Position, move: Move): Position {
  const mover = pieceAt(pos, move.from)
  if (mover === null) throw new Error('applyMove: no hay pieza en la casilla de origen')

  const board = [...pos.board] // copia: el original no se toca
  const isCapture = capturedPiece(pos, move) !== null

  // Al paso: el peón capturado no está en la casilla de llegada.
  if (isEnPassant(pos, move)) {
    const victim = enPassantVictimSquare(move, mover)
    if (victim !== null) board[victim] = null
  }

  // Enroque: además del rey, se mueve la torre.
  const castle = castleSideOf(pos, move)
  if (castle !== undefined) {
    board[castle.rookTo] = board[castle.rookFrom] ?? null
    board[castle.rookFrom] = null
  }

  // El movimiento en sí (con promoción si la hay).
  board[move.to] =
    move.promotion !== undefined ? { color: mover.color, type: move.promotion } : mover
  board[move.from] = null

  // Nueva casilla al paso: solo tras un avance doble de peón.
  const isDoublePush = mover.type === 'p' && Math.abs(rankOf(move.to) - rankOf(move.from)) === 2
  const enPassant = isDoublePush
    ? makeSquare(fileOf(move.from), (rankOf(move.from) + rankOf(move.to)) / 2)
    : null

  return {
    board,
    turn: opponent(mover.color),
    castling: updateCastlingRights(pos.castling, move.from, move.to),
    enPassant,
    halfmoveClock: mover.type === 'p' || isCapture ? 0 : pos.halfmoveClock + 1,
    fullmoveNumber: mover.color === 'b' ? pos.fullmoveNumber + 1 : pos.fullmoveNumber,
  }
}
