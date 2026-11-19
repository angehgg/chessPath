// A.5 — Reproducción automática ("Ver cómo se llega").
//
// La lógica es un "reducer": una función pura que recibe el estado y una acción
// y devuelve el estado nuevo. Al ser pura (sin temporizadores ni React) es fácil
// de probar; el temporizador vive en el componente y solo envía acciones 'tick'.

export type Playback = {
  /** Cuántas jugadas se han reproducido (0 = posición inicial). */
  step: number
  /** Jugadas totales hasta la posición elegida. */
  total: number
  playing: boolean
}

export type PlaybackAction =
  | { type: 'start'; total: number }
  | { type: 'tick' } // lo envía el temporizador
  | { type: 'toggle' } // play / pausa
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'first' }
  | { type: 'last' }
  | { type: 'stop' } // cerrar la reproducción

/** `null` = no hay reproducción en curso (se ve la posición elegida). */
export function playbackReducer(state: Playback | null, action: PlaybackAction): Playback | null {
  if (action.type === 'start') return { step: 0, total: action.total, playing: action.total > 0 }
  if (state === null || action.type === 'stop') return null

  const goTo = (step: number): Playback => ({
    ...state,
    step: Math.max(0, Math.min(state.total, step)),
    playing: false, // moverse a mano pausa la reproducción
  })

  switch (action.type) {
    case 'tick': {
      if (!state.playing) return state
      const step = Math.min(state.total, state.step + 1)
      return { ...state, step, playing: step < state.total }
    }
    case 'toggle':
      if (state.playing) return { ...state, playing: false }
      // Si ya había terminado, vuelve a empezar.
      if (state.step >= state.total) return { ...state, step: 0, playing: true }
      return { ...state, playing: true }
    case 'next':
      return goTo(state.step + 1)
    case 'prev':
      return goTo(state.step - 1)
    case 'first':
      return goTo(0)
    case 'last':
      return goTo(state.total)
  }
}
