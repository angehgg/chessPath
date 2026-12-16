// La pantalla con tablero en el MÓVIL (práctica de aperturas, partida local y contra
// Stockfish), con la distribución de las apps de ajedrez. Ocupa toda la ventana, sin
// desplazarse. En el escritorio las páginas usan su distribución de siempre (tablero y
// panel al lado, ver pages.css).
//
//   ┌ TopBar: ← Título [botón] ┐
//   │ (evaluación, tumbada)    │
//   │ tira del rival           │
//   │ TABLERO a todo el ancho  │
//   │ tu tira                  │
//   │ MoveStrip: ‹ e4 e5 Nf3 › │
//   └ ActionBar                ┘
//
// Lo que no cabe va en una hoja (Sheet) que sube desde abajo.
// Las usan VsGame (VsStockfish.tsx) y la práctica de aperturas (OpeningPage.tsx).

import { canGoBack, canGoForward } from '@chesspath/engine'
import { type ReactNode, useEffect, useRef } from 'react'
import { type GameStore, useGame } from '../store/gameStore'
import type { Annotation } from './GamePanel'
import { Icon, type IconName } from './Icon'
import { Link } from './Link'
import './GameScreen.css'

/** A dónde vuelve la flecha de la barra superior y qué título lleva. */
export type ScreenNav = {
  back: string
  /** Texto del enlace (en el móvil solo se ve la flecha). */
  backLabel: string
  title: string
}

export function TopBar({
  nav,
  subtitle,
  right,
}: {
  nav: ScreenNav
  subtitle?: string
  /** Botones a la derecha (opciones, información...). */
  right?: ReactNode
}) {
  return (
    <header className="gs-topbar">
      <Link to={nav.back} className="gs-back">
        <Icon name="back" />
        <span className="gs-back-label">{nav.backLabel}</span>
      </Link>
      <div className="gs-title">
        <h1>{nav.title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="gs-topbar-right">{right}</div>
    </header>
  )
}

/**
 * Las jugadas en una fila que se desplaza: ‹ 1. e4 e5 2. Nf3 ›. La jugada vista va
 * resaltada y siempre a la vista; las flechas de los lados van una atrás o adelante.
 */
export function MoveStrip({
  store,
  emptyText,
  bookPlies = 0,
  wrongIndex = null,
  annotations,
}: {
  store: GameStore
  emptyText: string
  bookPlies?: number
  wrongIndex?: number | null
  annotations?: readonly (Annotation | undefined)[]
}) {
  const game = useGame(store, (s) => s.game)
  const goTo = useGame(store, (s) => s.goTo)
  const goBack = useGame(store, (s) => s.goBack)
  const goForward = useGame(store, (s) => s.goForward)
  const listRef = useRef<HTMLOListElement>(null)

  // Que la jugada vista quede a la vista (al jugar, al pulsar ‹ ›, al rebobinar).
  // Hay un <li> por jugada: la vista es la número `cursor`.
  const { cursor } = game
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    if (cursor === 0) list.scrollTo({ left: 0, behavior: 'smooth' })
    else
      list.children[cursor - 1]?.scrollIntoView({
        block: 'nearest',
        inline: 'center',
        behavior: 'smooth',
      })
  }, [cursor])

  return (
    <nav className="gs-moves" aria-label="Jugadas">
      <button
        type="button"
        className="gs-moves-arrow"
        onClick={goBack}
        disabled={!canGoBack(game)}
        aria-label="Jugada anterior"
      >
        <Icon name="chevronLeft" />
      </button>
      {game.history.length === 0 ? (
        <p className="gs-moves-empty">{emptyText}</p>
      ) : (
        <ol ref={listRef}>
          {game.history.map((entry, i) => {
            const current = game.cursor === i + 1
            const note = annotations?.[i]
            return (
              <li key={i}>
                {i % 2 === 0 && <span className="gs-move-number">{i / 2 + 1}.</span>}
                <button
                  type="button"
                  className={`gs-move${current ? ' current' : ''}${i < bookPlies ? ' book' : ''}${i === wrongIndex ? ' wrong' : ''}`}
                  aria-current={current ? 'step' : undefined}
                  onClick={() => goTo(i + 1)}
                >
                  {note && (
                    <span
                      className="gs-move-note"
                      style={{ background: note.color }}
                      title={note.label}
                    >
                      {note.symbol}
                    </span>
                  )}
                  {entry.san}
                </button>
              </li>
            )
          })}
        </ol>
      )}
      <button
        type="button"
        className="gs-moves-arrow"
        onClick={goForward}
        disabled={!canGoForward(game)}
        aria-label="Jugada siguiente"
      >
        <Icon name="chevronRight" />
      </button>
    </nav>
  )
}

export type Action = {
  icon: IconName
  label: string
  onClick: () => void
  disabled?: boolean
  /** Encendido (p. ej. las pistas visibles). */
  active?: boolean
}

/** Barra de abajo: las acciones principales, cada una con su icono y su nombre. */
export function ActionBar({ actions }: { actions: readonly Action[] }) {
  return (
    <div className="gs-actions">
      {actions.map((a) => (
        <button
          key={a.label}
          type="button"
          className={`gs-action${a.active ? ' active' : ''}`}
          onClick={a.onClick}
          disabled={a.disabled}
          aria-pressed={a.active}
        >
          <Icon name={a.icon} />
          <span>{a.label}</span>
        </button>
      ))}
    </div>
  )
}

/**
 * Hoja que sube desde abajo con lo que no cabe en la pantalla. Es un <dialog> modal:
 * se cierra con Esc, con la ✕ o tocando fuera (en el fondo oscuro).
 */
export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="gs-sheet"
      aria-label={title}
      onClose={onClose}
      // Un toque en el fondo llega al propio <dialog> (el contenido está dentro de él).
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className="gs-sheet-body">
        <header className="gs-sheet-header">
          <h2>{title}</h2>
          <button
            type="button"
            className="gs-icon-button"
            onClick={() => ref.current?.close()}
            aria-label="Cerrar"
          >
            <Icon name="close" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
