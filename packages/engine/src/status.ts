// T3.3 — Estado de la partida: jaque, mate y ahogado
//
// - Sin movimientos legales y en jaque  → jaque mate (pierde el que mueve).
// - Sin movimientos legales y sin jaque → ahogado (tablas).
// (Las demás tablas — repetición, 50 movimientos, material — llegan en la fase 6.)

import { isInCheck, legalMoves } from './legal'
import type { GameStatus, Position } from './types'

export function gameStatus(pos: Position): GameStatus {
  const inCheck = isInCheck(pos)
  if (legalMoves(pos).length > 0) return { result: 'ongoing', inCheck }
  return { result: inCheck ? 'checkmate' : 'stalemate', inCheck }
}
