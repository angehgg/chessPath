// T1.3 — Posición y posición inicial

import { makeSquare } from './square'
import type { CastlingRights, Color, Piece, PieceType, Position, Square } from './types'

export const NO_CASTLING: CastlingRights = {
  whiteKingside: false,
  whiteQueenside: false,
  blackKingside: false,
  blackQueenside: false,
}

export const ALL_CASTLING: CastlingRights = {
  whiteKingside: true,
  whiteQueenside: true,
  blackKingside: true,
  blackQueenside: true,
}

/** Tablero vacío, turno de blancas, sin enroques ni al paso, contadores 0 y 1. */
export function emptyPosition(): Position {
  return {
    board: new Array<Piece | null>(64).fill(null),
    turn: 'w',
    castling: NO_CASTLING,
    enPassant: null,
    halfmoveClock: 0,
    fullmoveNumber: 1,
  }
}

const BACK_RANK: readonly PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']

/** La posición de salida de una partida normal. */
export function initialPosition(): Position {
  const board = new Array<Piece | null>(64).fill(null)
  for (let file = 0; file < 8; file++) {
    const type = BACK_RANK[file] ?? 'r'
    board[makeSquare(file, 0)] = { color: 'w', type }
    board[makeSquare(file, 1)] = { color: 'w', type: 'p' }
    board[makeSquare(file, 6)] = { color: 'b', type: 'p' }
    board[makeSquare(file, 7)] = { color: 'b', type }
  }
  return { ...emptyPosition(), board, castling: ALL_CASTLING }
}

/** Pieza en la casilla, o `null` si está vacía. */
export function pieceAt(pos: Position, sq: Square): Piece | null {
  return pos.board[sq] ?? null
}

/** El color contrario. */
export function opponent(color: Color): Color {
  return color === 'w' ? 'b' : 'w'
}

/** Casilla del rey de `color`, o `null` si no hay (posible en modo libre). */
export function findKing(pos: Position, color: Color): Square | null {
  const i = pos.board.findIndex((p) => p !== null && p.type === 'k' && p.color === color)
  return i === -1 ? null : i
}
