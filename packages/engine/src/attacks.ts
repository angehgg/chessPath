// T3.1 — ¿Está atacada una casilla?
//
// Truco: en lugar de generar todos los movimientos del rival, miramos "hacia fuera"
// desde la casilla. Si a salto de caballo hay un caballo rival, nos ataca; si en
// línea recta lo primero que hay es una torre o dama rival, nos ataca; etc.

import { BISHOP_DIRS, KING_STEPS, KNIGHT_JUMPS, pawnDirection, ROOK_DIRS } from './movegen'
import { pieceAt } from './position'
import { offsetSquare } from './square'
import type { Color, PieceType, Position, Square } from './types'

type Delta = readonly [number, number]

function hasPieceAt(
  pos: Position,
  sq: Square | null,
  color: Color,
  types: readonly PieceType[],
): boolean {
  if (sq === null) return false
  const p = pieceAt(pos, sq)
  return p !== null && p.color === color && types.includes(p.type)
}

function attackedByStep(
  pos: Position,
  sq: Square,
  by: Color,
  deltas: readonly Delta[],
  type: PieceType,
): boolean {
  return deltas.some(([df, dr]) => hasPieceAt(pos, offsetSquare(sq, df, dr), by, [type]))
}

function attackedBySlider(
  pos: Position,
  sq: Square,
  by: Color,
  dirs: readonly Delta[],
  types: readonly PieceType[],
): boolean {
  for (const [df, dr] of dirs) {
    let s = offsetSquare(sq, df, dr)
    while (s !== null) {
      if (pieceAt(pos, s) !== null) {
        if (hasPieceAt(pos, s, by, types)) return true
        break // la primera pieza tapa la línea
      }
      s = offsetSquare(s, df, dr)
    }
  }
  return false
}

/** true si alguna pieza del bando `by` ataca la casilla `sq`. */
export function isSquareAttacked(pos: Position, sq: Square, by: Color): boolean {
  // Un peón de `by` ataca en diagonal hacia delante, así que lo buscamos
  // en diagonal "hacia atrás" desde la casilla.
  const back = -pawnDirection(by)
  return (
    hasPieceAt(pos, offsetSquare(sq, -1, back), by, ['p']) ||
    hasPieceAt(pos, offsetSquare(sq, 1, back), by, ['p']) ||
    attackedByStep(pos, sq, by, KNIGHT_JUMPS, 'n') ||
    attackedByStep(pos, sq, by, KING_STEPS, 'k') ||
    attackedBySlider(pos, sq, by, ROOK_DIRS, ['r', 'q']) ||
    attackedBySlider(pos, sq, by, BISHOP_DIRS, ['b', 'q'])
  )
}
