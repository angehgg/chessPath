// Análisis en tiempo real: Stockfish (a fuerza máxima) evalúa posiciones de la
// partida mientras se juega, para la barra de evaluación, la mejor jugada y la
// verificación de las jugadas ya hechas.
//
// Las evaluaciones se guardan por posición (FEN) en una caché. Quien llama da una
// lista de posiciones que quiere, por orden de prioridad, y aquí se evalúa la
// primera que falte; al llegar su resultado, la siguiente; y así.
//
// El motor es UNO y lo comparten el rival, el análisis de la partida y esto. El
// cliente ya pone las órdenes en cola; aquí solo hay que no pedir nada cuando el
// motor está ocupado (`enabled = false`) y pararlo si lo que se quiere cambia.

import { useEffect, useState } from 'react'
import type { Evaluation, StockfishClient } from '../stockfish/client'

/** Algo más corto que el análisis final: tiene que llegar mientras juegas. */
const LIVE = { nodes: 800_000, movetimeMs: 1_500 }

export type EvalCache = ReadonlyMap<string, Evaluation>

/** `wanted`: FENs a evaluar, el más urgente primero. Devuelve todo lo evaluado. */
export function useLiveEvals(
  client: StockfishClient | null,
  wanted: readonly string[],
  enabled: boolean,
): EvalCache {
  const [cache, setCache] = useState<EvalCache>(() => new Map())
  // La siguiente posición a evaluar. El efecto depende solo de ella: si cambia (el
  // usuario mueve, rebobina...), se corta la búsqueda en curso y se pide la nueva.
  const next = wanted.find((fen) => !cache.has(fen)) ?? null

  useEffect(() => {
    if (!enabled || client === null || next === null) return
    let cancelled = false
    let finished = false
    client
      .evaluate(next, LIVE)
      .then((evaluation) => {
        finished = true
        if (!cancelled) setCache((c) => new Map(c).set(next, evaluation))
      })
      .catch(() => undefined) // si el motor falla, ya lo avisa la partida
    return () => {
      cancelled = true
      // Solo si sigue pensando: un `stop` tardío podría cortar la búsqueda de otro
      // (p. ej. la jugada del rival, que va después en la cola).
      if (!finished) client.stop()
    }
  }, [client, next, enabled])

  return cache
}
