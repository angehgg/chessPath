// T4.1 — Reglas intercambiables (patrón "Strategy")
//
// La partida (`game.ts`) y la interfaz no saben de ajedrez: le preguntan todo
// a un `Ruleset`. Así podemos cambiar entre reglas normales y modo libre en
// mitad de una partida sin tocar nada más.
//
// TypeScript: `interface` es como `type` para describir objetos; aquí define
// qué métodos tiene que tener cualquier conjunto de reglas.

import { applyMove, updateCastlingRights } from './apply'
import { isInCheck, isLegalMove, legalMovesFrom } from './legal'
import { opponent, pieceAt } from './position'
import { isValidSquare } from './square'
import { gameStatus } from './status'
import type { GameStatus, Move, Position, Square } from './types'

export type RulesetId = 'standard' | 'free'

export interface Ruleset {
  readonly id: RulesetId
  /** Movimientos permitidos para la pieza en `from`. */
  movesFrom(pos: Position, from: Square): Move[]
  /** true si `move` está permitido en `pos`. */
  isLegal(pos: Position, move: Move): boolean
  /** Aplica el movimiento (sin comprobar si es legal: usa `isLegal` antes). */
  apply(pos: Position, move: Move): Position
  status(pos: Position): GameStatus
}

/** Reglas normales del ajedrez. */
export const StandardRules: Ruleset = {
  id: 'standard',
  movesFrom: legalMovesFrom,
  isLegal: isLegalMove,
  apply: applyMove,
  status: gameStatus,
}

/**
 * Modo libre: cualquier pieza a cualquier casilla, sin turnos.
 * - Si en el destino hay una pieza (de cualquier color), se captura.
 * - No hay enroque, al paso ni promoción automáticos.
 * - El turno pasa al rival de la pieza movida, para que al volver a las reglas
 *   normales la partida continúe con sentido.
 * - Los derechos de enroque se pierden igual que en una partida normal si se
 *   mueve (o se captura) el rey o una torre desde su casilla inicial.
 */
export const FreeRules: Ruleset = {
  id: 'free',
  movesFrom(pos, from) {
    if (pieceAt(pos, from) === null) return []
    const moves: Move[] = []
    for (let to = 0; to < 64; to++) if (to !== from) moves.push({ from, to })
    return moves
  },
  isLegal(pos, move) {
    return (
      isValidSquare(move.from) &&
      isValidSquare(move.to) &&
      move.from !== move.to &&
      move.promotion === undefined &&
      pieceAt(pos, move.from) !== null
    )
  },
  apply(pos, move) {
    const mover = pieceAt(pos, move.from)
    if (mover === null) throw new Error('FreeRules.apply: no hay pieza en la casilla de origen')
    const isCapture = pieceAt(pos, move.to) !== null
    const board = [...pos.board]
    board[move.to] = mover
    board[move.from] = null
    return {
      board,
      turn: opponent(mover.color),
      castling: updateCastlingRights(pos.castling, move.from, move.to),
      enPassant: null,
      halfmoveClock: mover.type === 'p' || isCapture ? 0 : pos.halfmoveClock + 1,
      fullmoveNumber: mover.color === 'b' ? pos.fullmoveNumber + 1 : pos.fullmoveNumber,
    }
  },
  status(pos) {
    return { result: 'ongoing', inCheck: isInCheck(pos) }
  },
}

export function getRules(id: RulesetId): Ruleset {
  return id === 'standard' ? StandardRules : FreeRules
}
