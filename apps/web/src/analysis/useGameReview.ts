// Lanza el análisis de una partida con Stockfish y va informando del progreso.
//
// Se evalúa cada posición UNA vez (la de después de una jugada es la de antes de la
// siguiente) y al final se clasifican las jugadas con review.ts.

import { type Game, toFen } from '@chesspath/engine'
import { useEffect, useState } from 'react'
import type { StockfishClient } from '../stockfish/client'
import { type MoveReview, type PositionEval, reviewMoves } from './review'

/**
 * Límites por posición. Por nodos, para que el resultado sea igual en cualquier
 * dispositivo; el tiempo es un tope por si el dispositivo es lento.
 * Unas 40–60 posiciones × ~0,3 s ≈ 15–20 s en un PC normal.
 */
const ANALYSIS = { nodes: 300_000, movetimeMs: 1_000 }

export type ReviewState =
  | { status: 'idle' }
  | { status: 'running'; done: number; total: number }
  | { status: 'done'; moves: MoveReview[] }
  | { status: 'error' }

/**
 * Analiza `game` cuando `enabled` es true y el motor está listo. El resultado se
 * guarda junto al historial analizado: si la partida cambia (otra partida), vuelve
 * a 'idle' sin hacer nada más.
 */
export function useGameReview(
  client: StockfishClient | null,
  game: Game,
  bookPlies: number,
  enabled: boolean,
): ReviewState {
  const { history, initial } = game
  const [stored, setStored] = useState<{ history: Game['history']; state: ReviewState } | null>(
    null,
  )
  const current = stored?.history === history ? stored.state : null
  const finished = current?.status === 'done' || current?.status === 'error'

  useEffect(() => {
    if (!enabled || client === null || finished) return
    let cancelled = false
    const positions = [initial, ...history.map((e) => e.position)]
    // Las posiciones de teoría no hace falta analizarlas (salvo la última, que es
    // la «de antes» de la primera jugada propia).
    const first = Math.min(bookPlies, positions.length - 1)
    const total = positions.length - first
    const evals: (PositionEval | null)[] = positions.map(() => null)
    const report = (state: ReviewState) => !cancelled && setStored({ history, state })

    async function run() {
      for (let i = first; i < positions.length; i++) {
        report({ status: 'running', done: i - first, total })
        evals[i] = await client!.evaluate(toFen(positions[i]!), ANALYSIS)
        if (cancelled) return
      }
      report({ status: 'done', moves: reviewMoves(initial, history, evals, bookPlies) })
    }
    run().catch(() => report({ status: 'error' }))

    return () => {
      cancelled = true
      client.stop() // que no siga pensando en una posición que ya no interesa
    }
  }, [enabled, client, finished, history, initial, bookPlies])

  if (current !== null) return current
  // Aún no ha empezado (el efecto arranca tras pintar): ya lo contamos como en marcha.
  if (enabled && client !== null) return { status: 'running', done: 0, total: 1 }
  return { status: 'idle' }
}
