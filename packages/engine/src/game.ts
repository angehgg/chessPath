// T4.2 — Partida: historial, navegación y truncado
//
// Una `Game` es un valor inmutable: cada función devuelve una partida nueva.
// Esto encaja muy bien con React/Zustand (comparar `a === b` basta para saber
// si algo cambió).
//
// `cursor` indica qué posición se está viendo:
//   0 = posición inicial, n = después de las n primeras jugadas del historial.
// Si se juega estando "rebobinado" (cursor < history.length), las jugadas
// posteriores se descartan.

import { capturedPiece } from './apply'
import { initialPosition } from './position'
import { freeMoveNotation, moveToSan } from './san'
import type { Ruleset, RulesetId } from './rules'
import type { Move, Piece, Position } from './types'

export type HistoryEntry = {
  readonly move: Move
  /** Notación para mostrar: SAN ('Nf3') con reglas normales, 'Qd8xd2' en modo libre. */
  readonly san: string
  /** Con qué reglas se jugó (se puede cambiar de reglas a mitad de partida). */
  readonly rules: RulesetId
  /** La pieza capturada en esta jugada, o `null`. */
  readonly captured: Piece | null
  /** Posición después de la jugada. */
  readonly position: Position
}

export type Game = {
  readonly initial: Position
  readonly history: readonly HistoryEntry[]
  readonly cursor: number
}

export function newGame(initial: Position = initialPosition()): Game {
  return { initial, history: [], cursor: 0 }
}

/** La posición que se está viendo ahora. */
export function currentPosition(game: Game): Position {
  if (game.cursor === 0) return game.initial
  return game.history[game.cursor - 1]?.position ?? game.initial
}

/** La última jugada que llevó a la posición actual, o `null` al principio. */
export function lastEntry(game: Game): HistoryEntry | null {
  return game.cursor === 0 ? null : (game.history[game.cursor - 1] ?? null)
}

/**
 * Juega `move` desde la posición actual con las reglas dadas.
 * Devuelve la nueva partida, o `null` si el movimiento no está permitido.
 */
export function playMove(game: Game, move: Move, rules: Ruleset): Game | null {
  const pos = currentPosition(game)
  if (!rules.isLegal(pos, move)) return null
  const captured = rules.id === 'standard' ? capturedPiece(pos, move) : (pos.board[move.to] ?? null)
  const entry: HistoryEntry = {
    move,
    san: rules.id === 'standard' ? moveToSan(pos, move) : freeMoveNotation(pos, move),
    rules: rules.id,
    captured,
    position: rules.apply(pos, move),
  }
  // Truncado: se descartan las jugadas que hubiera por delante del cursor.
  const history = [...game.history.slice(0, game.cursor), entry]
  return { ...game, history, cursor: history.length }
}

/** Va a la posición `cursor` (se ajusta a los límites). */
export function goTo(game: Game, cursor: number): Game {
  const clamped = Math.max(0, Math.min(game.history.length, Math.trunc(cursor)))
  return clamped === game.cursor ? game : { ...game, cursor: clamped }
}

export const goBack = (game: Game): Game => goTo(game, game.cursor - 1)
export const goForward = (game: Game): Game => goTo(game, game.cursor + 1)
export const goToStart = (game: Game): Game => goTo(game, 0)
export const goToEnd = (game: Game): Game => goTo(game, game.history.length)

export const canGoBack = (game: Game): boolean => game.cursor > 0
export const canGoForward = (game: Game): boolean => game.cursor < game.history.length
