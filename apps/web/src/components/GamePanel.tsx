// Piezas del panel lateral de una partida, compartidas por «Partida local» y
// «Jugar contra Stockfish»: lista de jugadas, botones de navegación y teclado.
// Todas reciben el store de la partida que tienen que mostrar.
// (El teclado está en useKeyboardNavigation.ts.)

import { canGoBack, canGoForward } from '@chesspath/engine'
import { type GameStore, useGame } from '../store/gameStore'
import { Icon } from './Icon'

/** Símbolo junto a una jugada de la lista. */
export type Annotation = { symbol: string; color: string; label: string }

/**
 * Lista de jugadas en filas «1. e4 e5». Al pulsar una se ve la posición tras ella.
 * Las `bookPlies` primeras son teoría (no se jugaron en esta partida) y salen atenuadas.
 */
export function MoveList({
  store,
  emptyText,
  bookPlies = 0,
  wrongIndex = null,
  annotations,
}: {
  store: GameStore
  emptyText: string
  bookPlies?: number
  /** Índice de una jugada incorrecta (se marca en rojo), o `null`. */
  wrongIndex?: number | null
  /** Símbolo de color junto a cada jugada (categoría tras analizar la partida). */
  annotations?: readonly (Annotation | undefined)[]
}) {
  const game = useGame(store, (s) => s.game)
  const goTo = useGame(store, (s) => s.goTo)

  // Agrupamos el historial en filas de dos: [blancas, negras].
  const rows: { number: number; white: number; black: number | null }[] = []
  for (let i = 0; i < game.history.length; i += 2) {
    rows.push({ number: i / 2 + 1, white: i, black: i + 1 < game.history.length ? i + 1 : null })
  }

  function moveButton(index: number) {
    const entry = game.history[index]
    if (!entry) return null
    const current = game.cursor === index + 1
    return (
      <button
        type="button"
        className={`move-cell${current ? ' current' : ''}${index < bookPlies ? ' book' : ''}${index === wrongIndex ? ' wrong' : ''}`}
        aria-current={current ? 'step' : undefined}
        onClick={() => goTo(index + 1)}
      >
        {entry.san}
        {annotations?.[index] && (
          <span
            className="move-annotation"
            style={{ background: annotations[index].color }}
            title={annotations[index].label}
          >
            {annotations[index].symbol}
          </span>
        )}
      </button>
    )
  }

  return (
    <div className="move-list">
      {rows.length === 0 ? (
        <p className="hint">{emptyText}</p>
      ) : (
        <ol>
          {rows.map((row) => (
            <li key={row.number}>
              <span className="move-number">{row.number}.</span>
              {moveButton(row.white)}
              {row.black !== null && moveButton(row.black)}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

/** Botones ⏮ ◀ ▶ ⏭. */
export function NavControls({ store }: { store: GameStore }) {
  const game = useGame(store, (s) => s.game)
  const goBack = useGame(store, (s) => s.goBack)
  const goForward = useGame(store, (s) => s.goForward)
  const goToStart = useGame(store, (s) => s.goToStart)
  const goToEnd = useGame(store, (s) => s.goToEnd)
  const back = canGoBack(game)
  const forward = canGoForward(game)

  return (
    <div className="controls">
      <button
        type="button"
        className="btn"
        onClick={goToStart}
        disabled={!back}
        aria-label="Al principio"
      >
        <Icon name="first" />
      </button>
      <button
        type="button"
        className="btn"
        onClick={goBack}
        disabled={!back}
        aria-label="Jugada anterior"
      >
        <Icon name="prev" />
      </button>
      <button
        type="button"
        className="btn"
        onClick={goForward}
        disabled={!forward}
        aria-label="Jugada siguiente"
      >
        <Icon name="next" />
      </button>
      <button
        type="button"
        className="btn"
        onClick={goToEnd}
        disabled={!forward}
        aria-label="Al final"
      >
        <Icon name="last" />
      </button>
    </div>
  )
}
