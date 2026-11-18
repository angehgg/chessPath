// T5.2 — Store global con Zustand
//
// Un "store" guarda el estado de la aplicación fuera de los componentes.
// Cualquier componente puede leer una parte con `useGameStore((s) => s.algo)`
// y se vuelve a pintar solo cuando ESA parte cambia.
//
// Toda la lógica de ajedrez la hace el motor; aquí solo decidimos qué guardar
// y qué pasa al pulsar cada cosa.

import {
  currentPosition,
  type Game,
  getRules,
  goBack,
  goForward,
  goToEnd,
  goToStart,
  type Move,
  newGame,
  playMove,
  type RulesetId,
  type Square,
} from '@chesspath/engine'
import { create } from 'zustand'

export type GameState = {
  /** La partida: historial completo + qué posición se está viendo. */
  game: Game
  /** Reglas activas para la PRÓXIMA jugada. */
  rulesId: RulesetId
  /** true = negras abajo. */
  flipped: boolean
  /** Casilla seleccionada con el primer clic, o `null`. */
  selected: Square | null

  /** Clic en una casilla: seleccionar, mover o deseleccionar. */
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
}

/** Estado inicial (también lo usan los tests para reiniciar). */
export const initialState = {
  game: newGame(),
  rulesId: 'standard' as RulesetId,
  flipped: false,
  selected: null,
} satisfies Partial<GameState>

export const useGameStore = create<GameState>()((set, get) => ({
  ...initialState,

  clickSquare(sq) {
    const { game, rulesId, selected } = get()
    const pos = currentPosition(game)
    const rules = getRules(rulesId)

    if (selected !== null) {
      if (sq === selected) {
        set({ selected: null })
        return
      }
      const candidates = rules.movesFrom(pos, selected).filter((m) => m.to === sq)
      if (candidates.length > 0) {
        // Si es una promoción hay 4 candidatos; de momento, dama (el selector llega en T5.4).
        const move = candidates.find((m) => m.promotion === 'q') ?? candidates[0]
        if (move !== undefined && get().playMove(move)) return
      }
    }

    // Seleccionar solo si esa pieza tiene algún movimiento.
    set({ selected: rules.movesFrom(pos, sq).length > 0 ? sq : null })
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
}))
