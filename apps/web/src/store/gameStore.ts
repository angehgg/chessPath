// T5.2 — Store global con Zustand
//
// Un "store" guarda el estado de la aplicación fuera de los componentes.
// Cualquier componente puede leer una parte con `useGame(store, (s) => s.algo)`
// y se vuelve a pintar solo cuando ESA parte cambia.
//
// Puede haber varias partidas a la vez (la local, la de Stockfish...): cada una
// es un store creado con `createGameStore()`, y los componentes reciben cuál usar.
//
// Toda la lógica de ajedrez la hace el motor; aquí solo decidimos qué guardar
// y qué pasa al pulsar cada cosa.

import {
  currentPosition,
  type Game,
  getRules,
  goBack,
  goForward,
  goTo,
  goToEnd,
  goToStart,
  type Move,
  newGame,
  playMove,
  type RulesetId,
  type Square,
} from '@chesspath/engine'
import { createStore, type StoreApi, useStore } from 'zustand'

export type GameState = {
  /** La partida: historial completo + qué posición se está viendo. */
  game: Game
  /** Reglas activas para la PRÓXIMA jugada. */
  rulesId: RulesetId
  /** true = negras abajo. */
  flipped: boolean
  /** Casilla seleccionada con el primer clic, o `null`. */
  selected: Square | null

  /**
   * Se pulsa una casilla (ratón o dedo abajo). Puede jugar una jugada (si había
   * una pieza seleccionada y esa casilla es destino válido) o seleccionar una pieza.
   * Devuelve true si se ha seleccionado una pieza que se puede empezar a arrastrar.
   */
  pressSquare: (sq: Square) => boolean
  /**
   * Se suelta tras `pressSquare`. `to` es la casilla donde se suelta
   * (la misma = fue un clic; `null` = fuera del tablero).
   */
  releaseSquare: (from: Square, to: Square | null) => void
  /** Clic completo (pulsar y soltar en la misma casilla). */
  clickSquare: (sq: Square) => void
  /** Intenta jugar un movimiento; devuelve true si se jugó. */
  playMove: (move: Move) => boolean
  newGame: () => void
  setRules: (id: RulesetId) => void
  flip: () => void
  goBack: () => void
  goForward: () => void
  goToStart: () => void
  goToEnd: () => void
  /** Salta a la posición tras `cursor` jugadas (0 = posición inicial). */
  goTo: (cursor: number) => void
}

/** Estado inicial (también lo usan los tests para reiniciar). */
export const initialState = {
  game: newGame(),
  rulesId: 'standard' as RulesetId,
  flipped: false,
  selected: null,
} satisfies Partial<GameState>

/** Intenta jugar de `from` a `to` con las reglas activas. Devuelve true si se jugó. */
function tryMove(get: () => GameState, from: Square, to: Square): boolean {
  const { game, rulesId } = get()
  const candidates = getRules(rulesId)
    .movesFrom(currentPosition(game), from)
    .filter((m) => m.to === to)
  // Si es una promoción hay 4 candidatos; de momento, dama (el selector llega en T5.4).
  const move = candidates.find((m) => m.promotion === 'q') ?? candidates[0]
  return move !== undefined && get().playMove(move)
}

/** Una partida. Fuera de React: `store.getState()`, `store.setState(...)`. */
export type GameStore = StoreApi<GameState>

/**
 * Crea un store de partida nuevo e independiente. Cada pantalla que tenga su
 * propia partida (local, contra Stockfish...) usa el suyo, y así no se mezclan.
 */
export function createGameStore(): GameStore {
  /** Si la pieza ya estaba seleccionada al pulsarla (para saber si un clic la deselecciona). */
  let pressedWasSelected = false

  return createStore<GameState>()((set, get) => ({
    ...initialState,

    pressSquare(sq) {
      const { game, rulesId, selected } = get()
      const pos = currentPosition(game)
      const rules = getRules(rulesId)

      // ¿Segundo clic de un clic-clic? Si la casilla es un destino válido, se juega.
      if (selected !== null && selected !== sq && tryMove(get, selected, sq)) return false

      // Si no, seleccionamos la pieza pulsada (solo si tiene algún movimiento).
      if (rules.movesFrom(pos, sq).length > 0) {
        pressedWasSelected = selected === sq
        set({ selected: sq })
        return true
      }
      set({ selected: null })
      return false
    },

    releaseSquare(from, to) {
      if (to === null) return // soltada fuera: la pieza vuelve y sigue seleccionada
      if (to === from) {
        // Fue un clic: pulsar una pieza que ya estaba seleccionada la deselecciona.
        if (pressedWasSelected) set({ selected: null })
        return
      }
      tryMove(get, from, to)
    },

    clickSquare(sq) {
      if (get().pressSquare(sq)) get().releaseSquare(sq, sq)
    },

    playMove(move) {
      const { game, rulesId } = get()
      const next = playMove(game, move, getRules(rulesId))
      if (next === null) return false
      set({ game: next, selected: null })
      return true
    },

    newGame: () => set({ game: newGame(), selected: null }),
    setRules: (id) => set({ rulesId: id, selected: null }),
    flip: () => set((s) => ({ flipped: !s.flipped })),
    goBack: () => set((s) => ({ game: goBack(s.game), selected: null })),
    goForward: () => set((s) => ({ game: goForward(s.game), selected: null })),
    goToStart: () => set((s) => ({ game: goToStart(s.game), selected: null })),
    goToEnd: () => set((s) => ({ game: goToEnd(s.game), selected: null })),
    goTo: (cursor) => set((s) => ({ game: goTo(s.game, cursor), selected: null })),
  }))
}

/** La partida local (pantalla «Partida local»). */
export const localGame = createGameStore()

/**
 * Hook para leer una parte de una partida desde un componente, p. ej.
 * `const game = useGame(store, (s) => s.game)`. Repinta solo si esa parte cambia.
 */
export function useGame<T>(store: GameStore, selector: (s: GameState) => T): T {
  return useStore(store, selector)
}
