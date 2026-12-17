// Lectura de las jugadas de un PGN (solo la línea principal).
//
// Un PGN tiene cabeceras ([Event "..."]) y el texto de las jugadas, que puede traer
// números de jugada (1. / 1...), comentarios ({...} y ; hasta fin de línea),
// valoraciones ($1, !, ?), variantes entre paréntesis y el resultado (1-0...).
// Nos quedamos solo con las jugadas de la línea principal, y las validamos con el
// motor reproduciéndolas desde la posición inicial.

import { applyMove } from './apply'
import { parseFen } from './fen'
import { type Game, newGame, playMove } from './game'
import { initialPosition } from './position'
import { StandardRules } from './rules'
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

// --- Importar una partida completa (lichess, chess.com…) ---
//
// Lo que exportan lichess y chess.com es PGN estándar: cabeceras + jugadas, con
// comentarios del reloj ({[%clk 0:09:58]}) y a veces de la evaluación ({[%eval 0.3]}),
// que `pgnToSanList` ya quita. Lo único extra que hay que mirar son dos cabeceras:
// - [FEN "..."] (con [SetUp "1"]): la partida empieza desde una posición concreta.
// - [Variant "..."]: si es otra variante (Chess960, Crazyhouse…) no la podemos jugar.

/** Las cabeceras del principio del PGN, p. ej. { White: 'Magnus', Result: '1-0' }. */
export function pgnHeaders(pgn: string): Record<string, string> {
  const headers: Record<string, string> = {}
  for (const line of pgn.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (trimmed === '') continue
    // [Nombre "valor"]: el valor puede llevar comillas escapadas (\").
    const m = /^\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]$/.exec(trimmed)
    if (!m) break // se acabaron las cabeceras: empiezan las jugadas
    headers[m[1]!] = m[2]!.replace(/\\(.)/g, '$1')
  }
  return headers
}

/** Variantes que son ajedrez normal (las demás no se pueden importar). */
const STANDARD_VARIANTS = ['', 'standard', 'from position', 'normal']

export type ImportedGame = {
  game: Game
  headers: Record<string, string>
}

/**
 * Convierte un PGN (de lichess, chess.com o cualquier otro sitio) en una partida,
 * con el cursor al final. Si trae varias partidas, se queda con la primera.
 * Lanza un Error con un mensaje para el usuario si no se puede importar.
 */
export function gameFromPgn(pgn: string): ImportedGame {
  const headers = pgnHeaders(pgn)

  const variant = (headers['Variant'] ?? '').trim().toLowerCase()
  if (!STANDARD_VARIANTS.includes(variant))
    throw new Error(
      `Solo se pueden importar partidas de ajedrez normal (esta es «${headers['Variant']}»).`,
    )

  let start = initialPosition()
  const fen = headers['FEN']
  if (fen !== undefined) {
    try {
      start = parseFen(fen)
    } catch (e) {
      throw new Error(`La posición inicial (FEN) no es válida: ${(e as Error).message}`, {
        cause: e,
      })
    }
  }

  const { moves } = parsePgn(pgn, start)
  if (moves.length === 0 && fen === undefined)
    throw new Error('No se ha encontrado ninguna jugada en el texto.')

  // Construimos la partida jugada a jugada (así cada entrada tiene su SAN y capturas).
  let game = newGame(start)
  for (const move of moves) {
    const next = playMove(game, move, StandardRules)
    if (next === null) throw new Error('El PGN contiene una jugada ilegal.') // no debería pasar
    game = next
  }
  return { game, headers }
}
