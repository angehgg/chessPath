// Fase 2 — Movimientos pseudo-legales
//
// "Pseudo-legal" = respeta cómo se mueve cada pieza, pero todavía NO comprueba
// si el movimiento deja al propio rey en jaque. Eso se filtra en `legal.ts` (fase 3).

import { pieceAt } from './position'
import { offsetSquare, rankOf } from './square'
import type { Move, Piece, Position, PromotionType, Square } from './types'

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

export const ROOK_DIRS: readonly Delta[] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
]

export const BISHOP_DIRS: readonly Delta[] = [
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
]

export const QUEEN_DIRS: readonly Delta[] = [...ROOK_DIRS, ...BISHOP_DIRS]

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
 * Piezas deslizantes (alfil, torre, dama): avanzan en cada dirección hasta
 * chocar. Si chocan con una rival, la pueden capturar; si es propia, no.
 */
function slideMoves(pos: Position, from: Square, piece: Piece, dirs: readonly Delta[]): Move[] {
  const moves: Move[] = []
  for (const [df, dr] of dirs) {
    let to = offsetSquare(from, df, dr)
    while (to !== null) {
      const other = pieceAt(pos, to)
      if (other === null) {
        moves.push({ from, to })
      } else {
        if (other.color !== piece.color) moves.push({ from, to })
        break
      }
      to = offsetSquare(to, df, dr)
    }
  }
  return moves
}

export const PROMOTION_TYPES: readonly PromotionType[] = ['q', 'r', 'b', 'n']

/** Hacia dónde avanzan los peones de cada color: +1 fila las blancas, -1 las negras. */
export function pawnDirection(color: Piece['color']): number {
  return color === 'w' ? 1 : -1
}

/** Añade el movimiento del peón; si llega a la última fila, una versión por cada promoción. */
function pushPawnMove(moves: Move[], from: Square, to: Square): void {
  const lastRank = rankOf(to) === 0 || rankOf(to) === 7
  if (!lastRank) {
    moves.push({ from, to })
    return
  }
  for (const promotion of PROMOTION_TYPES) moves.push({ from, to, promotion })
}

/**
 * Peones: avanzan 1 (o 2 desde su fila inicial) si está libre,
 * capturan en diagonal, y pueden capturar al paso en `pos.enPassant`.
 */
function pawnMoves(pos: Position, from: Square, piece: Piece): Move[] {
  const moves: Move[] = []
  const dir = pawnDirection(piece.color)
  const startRank = piece.color === 'w' ? 1 : 6

  const one = offsetSquare(from, 0, dir)
  if (one !== null && pieceAt(pos, one) === null) {
    pushPawnMove(moves, from, one)
    const two = offsetSquare(from, 0, 2 * dir)
    if (rankOf(from) === startRank && two !== null && pieceAt(pos, two) === null) {
      moves.push({ from, to: two })
    }
  }

  for (const df of [-1, 1]) {
    const to = offsetSquare(from, df, dir)
    if (to === null) continue
    if (isEnemy(pos, to, piece) || to === pos.enPassant) pushPawnMove(moves, from, to)
  }
  return moves
}

/** Datos de cada enroque: casillas de rey y torre, y casillas que deben estar vacías. */
export type CastleSide = {
  readonly color: Piece['color']
  readonly right: keyof Position['castling']
  readonly kingFrom: Square
  readonly kingTo: Square
  readonly rookFrom: Square
  readonly rookTo: Square
  /** Casillas entre rey y torre que tienen que estar libres. */
  readonly empty: readonly Square[]
  /** Casillas por las que pasa el rey (incluida la de llegada); no pueden estar atacadas. */
  readonly kingPath: readonly Square[]
}

// Índices: a1=0 b1=1 c1=2 d1=3 e1=4 f1=5 g1=6 h1=7 · a8=56 ... e8=60 ... h8=63
export const CASTLE_SIDES: readonly CastleSide[] = [
  {
    color: 'w',
    right: 'whiteKingside',
    kingFrom: 4,
    kingTo: 6,
    rookFrom: 7,
    rookTo: 5,
    empty: [5, 6],
    kingPath: [5, 6],
  },
  {
    color: 'w',
    right: 'whiteQueenside',
    kingFrom: 4,
    kingTo: 2,
    rookFrom: 0,
    rookTo: 3,
    empty: [1, 2, 3],
    kingPath: [3, 2],
  },
  {
    color: 'b',
    right: 'blackKingside',
    kingFrom: 60,
    kingTo: 62,
    rookFrom: 63,
    rookTo: 61,
    empty: [61, 62],
    kingPath: [61, 62],
  },
  {
    color: 'b',
    right: 'blackQueenside',
    kingFrom: 60,
    kingTo: 58,
    rookFrom: 56,
    rookTo: 59,
    empty: [57, 58, 59],
    kingPath: [59, 58],
  },
]

/** El enroque que representa este movimiento de rey, o `undefined` si no es un enroque. */
export function castleSideOf(pos: Position, move: Move): CastleSide | undefined {
  const piece = pieceAt(pos, move.from)
  if (piece === null || piece.type !== 'k') return undefined
  return CASTLE_SIDES.find(
    (c) => c.color === piece.color && c.kingFrom === move.from && c.kingTo === move.to,
  )
}

/**
 * Enroque, condiciones básicas: conserva el derecho, rey y torre están en su
 * casilla y no hay piezas entre ellos. Que el rey no esté en jaque ni pase por
 * casillas atacadas se comprueba en `legal.ts` (T3.2).
 */
function castlingMoves(pos: Position, from: Square, piece: Piece): Move[] {
  const moves: Move[] = []
  for (const c of CASTLE_SIDES) {
    if (c.color !== piece.color || c.kingFrom !== from || !pos.castling[c.right]) continue
    const rook = pieceAt(pos, c.rookFrom)
    if (rook === null || rook.type !== 'r' || rook.color !== piece.color) continue
    if (c.empty.every((s) => pieceAt(pos, s) === null)) moves.push({ from, to: c.kingTo })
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
      return [...stepMoves(pos, from, piece, KING_STEPS), ...castlingMoves(pos, from, piece)]
    case 'b':
      return slideMoves(pos, from, piece, BISHOP_DIRS)
    case 'r':
      return slideMoves(pos, from, piece, ROOK_DIRS)
    case 'q':
      return slideMoves(pos, from, piece, QUEEN_DIRS)
    case 'p':
      return pawnMoves(pos, from, piece)
  }
}

/** Todos los movimientos pseudo-legales del bando al que le toca. */
export function pseudoLegalMoves(pos: Position): Move[] {
  const moves: Move[] = []
  for (let sq = 0; sq < 64; sq++) moves.push(...pseudoLegalMovesFrom(pos, sq))
  return moves
}
