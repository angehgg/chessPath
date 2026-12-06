// Traducción entre las jugadas de nuestro motor (`Move`) y el formato UCI de Stockfish.
//
// UCI escribe las jugadas como casilla de origen + destino (+ pieza si es promoción):
//   'e2e4'   peón de e2 a e4
//   'e7e8q'  promoción a dama (la pieza, en minúscula)
//   'e1g1'   enroque corto blanco: se escribe como el movimiento del REY
// UCI no distingue capturas ni al paso: eso lo sabe el motor por la posición.

import {
  applyMove,
  legalMoves,
  type Move,
  moveToSan,
  type Position,
  squareName,
} from '@chesspath/engine'

export function moveToUci(move: Move): string {
  return squareName(move.from) + squareName(move.to) + (move.promotion ?? '')
}

/**
 * Convierte texto UCI en una jugada LEGAL de `pos`, o `null` si no lo es.
 * En vez de "fabricar" el Move a mano la buscamos entre las legales: así el
 * enroque, el al paso y la promoción salen bien sin casos especiales, y de paso
 * validamos lo que dice Stockfish con nuestro propio motor.
 */
export function uciToMove(pos: Position, uci: string): Move | null {
  return legalMoves(pos).find((m) => moveToUci(m) === uci) ?? null
}

/** Convierte una línea de jugadas UCI (el `pv` de Stockfish) a SAN. Se corta en la primera que no sea legal. */
export function pvToSan(start: Position, pv: readonly string[]): string[] {
  const out: string[] = []
  let pos = start
  for (const uci of pv) {
    const move = uciToMove(pos, uci)
    if (!move) break
    out.push(moveToSan(pos, move))
    pos = applyMove(pos, move)
  }
  return out
}
