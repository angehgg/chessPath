// T3.4 — Perft ("performance test")
//
// Cuenta cuántas posiciones distintas se alcanzan jugando todas las secuencias
// legales de `depth` medias jugadas. Hay valores de referencia publicados para
// muchas posiciones: si el motor da exactamente esos números, su generación de
// movimientos es correcta (enroques, al paso, promociones, clavadas...).

import { applyMove } from './apply'
import { legalMoves } from './legal'
import type { Position } from './types'

export function perft(pos: Position, depth: number): number {
  if (depth === 0) return 1
  const moves = legalMoves(pos)
  if (depth === 1) return moves.length
  let nodes = 0
  for (const move of moves) nodes += perft(applyMove(pos, move), depth - 1)
  return nodes
}
