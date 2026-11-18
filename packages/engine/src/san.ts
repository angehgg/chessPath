// T4.4 — Notación SAN (Standard Algebraic Notation): 'e4', 'Nf3', 'exd5', 'O-O', 'e8=Q+', 'Qxf7#'
//
// Reglas:
// - Letra de la pieza en mayúscula (N B R Q K); los peones no llevan letra.
// - 'x' si captura; un peón que captura indica su columna de origen ('exd5').
// - Si dos piezas iguales pueden ir a la misma casilla, se desambigua con la
//   columna de origen, si no basta con la fila, y si tampoco, con ambas.
// - Promoción: '=Q'. Enroque: 'O-O' / 'O-O-O'. Jaque '+', mate '#'.

import { applyMove, capturedPiece } from './apply'
import { castleSideOf } from './movegen'
import { legalMoves } from './legal'
import { pieceAt } from './position'
import { fileOf, rankOf, squareName } from './square'
import { gameStatus } from './status'
import type { Move, Position } from './types'

function checkSuffix(after: Position): string {
  const status = gameStatus(after)
  if (status.result === 'checkmate') return '#'
  return status.inCheck ? '+' : ''
}

/** SAN de un movimiento legal en `pos`. */
export function moveToSan(pos: Position, move: Move): string {
  const piece = pieceAt(pos, move.from)
  if (piece === null) throw new Error('moveToSan: no hay pieza en la casilla de origen')
  const suffix = checkSuffix(applyMove(pos, move))

  const castle = castleSideOf(pos, move)
  if (castle !== undefined) return (move.to > move.from ? 'O-O' : 'O-O-O') + suffix

  const capture = capturedPiece(pos, move) !== null ? 'x' : ''
  const to = squareName(move.to)

  if (piece.type === 'p') {
    const from = capture ? squareName(move.from)[0] : ''
    const promo = move.promotion !== undefined ? `=${move.promotion.toUpperCase()}` : ''
    return `${from}${capture}${to}${promo}${suffix}`
  }

  // Desambiguación: otras piezas del mismo tipo que también pueden ir a `to`.
  const rivals = legalMoves(pos).filter(
    (m) => m.to === move.to && m.from !== move.from && pieceAt(pos, m.from)?.type === piece.type,
  )
  let disambiguation = ''
  if (rivals.length > 0) {
    const fromName = squareName(move.from)
    const sameFile = rivals.some((m) => fileOf(m.from) === fileOf(move.from))
    const sameRank = rivals.some((m) => rankOf(m.from) === rankOf(move.from))
    if (!sameFile) disambiguation = fromName[0] ?? ''
    else if (!sameRank) disambiguation = fromName[1] ?? ''
    else disambiguation = fromName
  }

  return `${piece.type.toUpperCase()}${disambiguation}${capture}${to}${suffix}`
}

/** Quita lo que no cambia el movimiento: '+', '#', '!', '?', y acepta '0-0'. */
function normalizeSan(san: string): string {
  return san
    .trim()
    .replace(/[+#!?]+$/, '')
    .replace(/^0-0-0$/, 'O-O-O')
    .replace(/^0-0$/, 'O-O')
}

/** Movimiento legal que corresponde a un texto SAN, o `null` si no hay ninguno. */
export function sanToMove(pos: Position, san: string): Move | null {
  const wanted = normalizeSan(san)
  return legalMoves(pos).find((m) => normalizeSan(moveToSan(pos, m)) === wanted) ?? null
}

/** Notación para jugadas del modo libre: pieza, origen, '-' o 'x', destino. Ej: 'Qd8xd2'. */
export function freeMoveNotation(pos: Position, move: Move): string {
  const piece = pieceAt(pos, move.from)
  const letter = piece === null || piece.type === 'p' ? '' : piece.type.toUpperCase()
  const sep = pieceAt(pos, move.to) !== null ? 'x' : '-'
  return `${letter}${squareName(move.from)}${sep}${squareName(move.to)}`
}
