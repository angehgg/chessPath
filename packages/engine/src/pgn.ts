// Lectura de las jugadas de un PGN (solo la línea principal).
//
// Un PGN tiene cabeceras ([Event "..."]) y el texto de las jugadas, que puede traer
// números de jugada (1. / 1...), comentarios ({...} y ; hasta fin de línea),
// valoraciones ($1, !, ?), variantes entre paréntesis y el resultado (1-0...).
// Nos quedamos solo con las jugadas de la línea principal, y las validamos con el
// motor reproduciéndolas desde la posición inicial.

import { applyMove } from './apply'
import { initialPosition } from './position'
import { sanToMove } from './san'
import type { Move, Position } from './types'

/** Las jugadas en SAN de la línea principal, sin validar. */
export function pgnToSanList(pgn: string): string[] {
  const text = pgn
    .replace(/^\s*\[[^\]]*\]\s*$/gm, ' ') // cabeceras
    .replace(/\{[^}]*\}/g, ' ') // comentarios {…}
    .replace(/;[^\n]*/g, ' ') // comentarios ; hasta fin de línea

  // Quitamos las variantes (…), que pueden ir anidadas.
  let main = ''
  let depth = 0
  for (const ch of text) {
    if (ch === '(') depth++
    else if (ch === ')') depth = Math.max(0, depth - 1)
    else if (depth === 0) main += ch
  }

  const out: string[] = []
  for (let token of main.split(/\s+/)) {
    token = token.replace(/^\d+\.+/, '') // «1.e4» o «1...e5» pegados
    token = token.replace(/[!?]+$/, '') // valoraciones pegadas: e4!?
    if (token === '' || /^\$\d+$/.test(token)) continue
    if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(token)) break
    out.push(token)
  }
  return out
}

export type ParsedLine = {
  moves: Move[]
  /** Posición tras cada jugada (positions[i] = después de moves[i]). */
  positions: Position[]
}

/**
 * Reproduce un PGN desde `start` (por defecto la posición inicial).
 * Lanza un Error si alguna jugada no es legal, indicando cuál.
 */
export function parsePgn(pgn: string, start: Position = initialPosition()): ParsedLine {
  const moves: Move[] = []
  const positions: Position[] = []
  let pos = start
  for (const san of pgnToSanList(pgn)) {
    const move = sanToMove(pos, san)
    if (!move) throw new Error(`Jugada no válida en el PGN: ${san} (jugada ${moves.length + 1})`)
    pos = applyMove(pos, move)
    moves.push(move)
    positions.push(pos)
  }
  return { moves, positions }
}
