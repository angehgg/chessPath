// Qué piezas se han desplazado entre dos posiciones (para animarlas).
//
// No hace falta saber qué jugada se hizo: se comparan las dos posiciones. Así sirve
// igual al jugar, al rebobinar (← →), con el enroque (rey y torre) o al reiniciar.

import { fileOf, pieceAt, type Position, rankOf, type Square } from '@chesspath/engine'

/**
 * Devuelve, para cada casilla de destino, la casilla de la que viene su pieza.
 * Las piezas que aparecen sin origen claro (p. ej. una promoción) no se incluyen.
 */
export function pieceMoves(before: Position, after: Position): Map<Square, Square> {
  const same = (sq: Square) => {
    const a = pieceAt(before, sq)
    const b = pieceAt(after, sq)
    return a?.color === b?.color && a?.type === b?.type
  }

  // Casillas que han perdido su pieza (o la han cambiado): posibles orígenes.
  const vacated: Square[] = []
  for (let sq = 0; sq < 64; sq++) {
    if (pieceAt(before, sq) !== null && !same(sq)) vacated.push(sq)
  }

  const moves = new Map<Square, Square>()
  for (let to = 0; to < 64; to++) {
    const piece = pieceAt(after, to)
    if (piece === null || same(to)) continue
    // Origen: la casilla vaciada más cercana que tenía una pieza igual.
    let best: Square | null = null
    let bestDistance = Infinity
    for (const from of vacated) {
      const p = pieceAt(before, from)
      if (p?.color !== piece.color || p.type !== piece.type) continue
      const distance = Math.max(
        Math.abs(fileOf(from) - fileOf(to)),
        Math.abs(rankOf(from) - rankOf(to)),
      )
      if (distance < bestDistance) {
        best = from
        bestDistance = distance
      }
    }
    if (best !== null) {
      moves.set(to, best)
      vacated.splice(vacated.indexOf(best), 1) // cada origen se usa una sola vez
    }
  }
  return moves
}
