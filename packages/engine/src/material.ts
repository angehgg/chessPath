// T4.3 — Material: piezas capturadas y puntos
//
// Valores clásicos: peón 1, caballo 3, alfil 3, torre 5, dama 9 (el rey no cuenta).
// Los puntos se calculan a partir del TABLERO (no de las capturas), así una
// promoción cuenta correctamente y también funciona en modo libre.

import type { Game } from './game'
import type { Color, Piece, PieceType, Position } from './types'

export const PIECE_VALUES: Readonly<Record<PieceType, number>> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
}

export type Material = {
  /** Puntos de material de cada bando sobre el tablero. */
  readonly w: number
  readonly b: number
  /** Ventaja de las blancas (negativo si van por delante las negras). */
  readonly diff: number
}

export function material(pos: Position): Material {
  let w = 0
  let b = 0
  for (const p of pos.board) {
    if (p === null) continue
    if (p.color === 'w') w += PIECE_VALUES[p.type]
    else b += PIECE_VALUES[p.type]
  }
  return { w, b, diff: w - b }
}

export type CapturedPieces = Readonly<Record<Color, readonly Piece[]>>

/**
 * Piezas que ha perdido cada bando hasta la posición actual (`cursor`),
 * de mayor a menor valor. `captured.b` = piezas negras capturadas (por las blancas).
 */
export function capturedPieces(game: Game): CapturedPieces {
  const lost: Record<Color, Piece[]> = { w: [], b: [] }
  for (const entry of game.history.slice(0, game.cursor)) {
    if (entry.captured !== null) lost[entry.captured.color].push(entry.captured)
  }
  const byValue = (a: Piece, c: Piece) => PIECE_VALUES[c.type] - PIECE_VALUES[a.type]
  return { w: lost.w.sort(byValue), b: lost.b.sort(byValue) }
}
