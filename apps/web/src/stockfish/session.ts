// Lo que no es interfaz de jugar contra Stockfish: niveles, arranque del motor y
// utilidades de la partida. (Los componentes están en components/VsStockfish.tsx;
// separarlos permite a Vite recargar los componentes sin perder el estado.)

import { type Color, currentPosition, getRules } from '@chesspath/engine'
import { useEffect, useState } from 'react'
import type { GameStore } from '../store/gameStore'
import { chooseProfile, detectCapabilities } from './capabilities'
import { StockfishClient } from './client'

// Miniaturas de los niveles. Vite convierte cada `import` de un SVG en su URL.
import aficionadoImg from '../assets/levels/aficionado.svg'
import avanzadoImg from '../assets/levels/avanzado.svg'
import granMaestroImg from '../assets/levels/gran-maestro.svg'
import iniciadoImg from '../assets/levels/iniciando.svg'
import maestroImg from '../assets/levels/maestro.svg'

/** `image: null` = sin miniatura (el nivel «Sin límites» se pinta en negro). */
export type Level = { label: string; elo: number | null; image: string | null }

/**
 * Niveles: uno por miniatura, con Elos intermedios. Stockfish no baja de 1320
 * con `UCI_LimitStrength`. `elo: null` = fuerza máxima, sin limitar el Elo.
 */
export const LEVELS: readonly Level[] = [
  { label: 'Iniciado', elo: 1350, image: iniciadoImg },
  { label: 'Aficionado', elo: 1600, image: aficionadoImg },
  { label: 'Avanzado', elo: 1900, image: avanzadoImg },
  { label: 'Maestro', elo: 2200, image: maestroImg },
  { label: 'Gran maestro', elo: 2500, image: granMaestroImg },
  { label: 'Sin límites', elo: null, image: null },
]

/** Nivel elegido por defecto (Aficionado). */
export const DEFAULT_LEVEL = 1

export type EngineState =
  | { status: 'loading' }
  | { status: 'ready'; client: StockfishClient }
  | { status: 'error'; message: string }

/** Con qué color juega la persona y contra qué nivel. */
export type Setup = Level & { human: Color }

/**
 * Arranca el motor al montar el componente y lo cierra al desmontarlo.
 * `alive` evita usar un motor que llega cuando el componente ya no está
 * (en desarrollo, React monta los efectos dos veces a propósito para detectarlo).
 */
export function useEngine(): EngineState {
  // El perfil se decide una sola vez, al crear el estado (función inicializadora).
  const [profile] = useState(() => chooseProfile(detectCapabilities()))
  const [state, setState] = useState<EngineState>(() =>
    profile === null
      ? { status: 'error', message: 'Tu navegador no puede ejecutar el motor (falta WebAssembly).' }
      : { status: 'loading' },
  )

  useEffect(() => {
    if (profile === null) return
    let alive = true
    let client: StockfishClient | null = null

    StockfishClient.create(profile)
      .then((c) => {
        if (!alive) return c.terminate()
        client = c
        setState({ status: 'ready', client: c })
      })
      .catch(() => {
        if (alive) setState({ status: 'error', message: 'No se ha podido cargar Stockfish.' })
      })

    return () => {
      alive = false
      client?.terminate()
    }
  }, [profile])

  return state
}

/** ¿Se ha jugado algo propio (más allá de la teoría) y la partida sigue? */
export function gameInProgress(store: GameStore, bookPlies = 0): boolean {
  const { game } = store.getState()
  const over = getRules('standard').status(currentPosition(game)).result !== 'ongoing'
  return game.history.length > bookPlies && !over
}
