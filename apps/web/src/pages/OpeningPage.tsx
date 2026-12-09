// Pantalla de una apertura: el esquema ramificado y el detalle del punto elegido.

import { useEffect, useMemo, useReducer, useState } from 'react'
import { Board } from '../components/Board'
import { Icon } from '../components/Icon'
import { Link } from '../components/Link'
import { OpeningTreeView } from '../components/OpeningTreeView'
import { findOpening } from '../openings'
import { playbackReducer } from '../openings/playback'
import { layoutExpanded, variantNames } from '../openings/focusTree'
import { lineEnd, neighborAlternative, nextMove, nextTrail } from '../openings/navigation'
import {
  moveLabel,
  nearestName,
  type OpeningNode,
  type OpeningTree,
  pathTo,
} from '../openings/tree'
import './pages.css'

/** Milisegundos entre jugadas al reproducir (la primera espera menos). */
const STEP_MS = 1400
const FIRST_STEP_MS = 700

export function OpeningPage({ id }: { id: string }) {
  const tree = findOpening(id)
  if (tree === undefined) {
    return (
      <main className="page">
        <p>Esa apertura no existe.</p>
        <Link to="/">← Volver al menú</Link>
      </main>
    )
  }
  // `key`: al cambiar de apertura se empieza de cero (selección, rastro, reproducción).
  return <OpeningView key={id} tree={tree} />
}

function OpeningView({ tree }: { tree: OpeningTree }) {
  // Al entrar se selecciona la posición que da nombre a la apertura.
  const initialId = [...tree.nodes.values()].find((n) => n.name === tree.data.name)?.id ?? ''
  const [selectedId, setSelectedId] = useState(initialId)
  // Rastro: la posición más profunda del camino que llevas (ver openings/navigation.ts).
  const [trailId, setTrailId] = useState(initialId)
  // `useReducer` es como `useState`, pero los cambios pasan por `playbackReducer`.
  const [playback, dispatch] = useReducer(playbackReducer, null)

  // Temporizador de la reproducción: cada vez que cambia `playback`, si está en marcha,
  // programa el siguiente paso. La función que devuelve el efecto cancela el anterior.
  useEffect(() => {
    if (!playback?.playing) return
    const timer = setTimeout(
      () => dispatch({ type: 'tick' }),
      playback.step === 0 ? FIRST_STEP_MS : STEP_MS,
    )
    return () => clearTimeout(timer)
  }, [playback])

  // Columna en la que se dibuja cada posición (para ← → entre alternativas).
  const columns = useMemo(
    () => new Map(layoutExpanded(tree.root).map((c) => [c.node.id, c.col])),
    [tree],
  )

  const { data } = tree
  const target = tree.nodes.get(selectedId) ?? tree.root
  const path = pathTo(target)

  // Lo que se ve en el detalle: la posición elegida, o la de la reproducción en curso.
  let shown: OpeningNode = target
  if (playback !== null) {
    shown = playback.step === 0 ? tree.root : (path[playback.step - 1] ?? target)
  }
  const title = shown.parent === null ? 'Posición inicial' : (nearestName(shown) ?? data.name)

  // Jugadas alternativas a la elegida (desde la misma posición anterior).
  const siblings = target.parent ? target.parent.children.filter((c) => c !== target) : []
  const optionName = (n: OpeningNode) =>
    n.name ?? n.lineName ?? `${variantNames(n).length} variantes`

  const trail = tree.nodes.get(trailId) ?? target

  function select(node: OpeningNode) {
    setSelectedId(node.id)
    setTrailId(nextTrail(trail, node).id)
    dispatch({ type: 'stop' })
  }

  // Navegación paso a paso (teclado y botones ◀ ▶ del panel).
  const columnOf = (n: OpeningNode) => columns.get(n.id) ?? 0
  const nav = {
    prev: target.parent,
    next: nextMove(target, trail),
    first: target.parent === null ? null : tree.root,
    last: nextMove(target, trail) === null ? null : lineEnd(target, trail),
    left: neighborAlternative(target, -1, columnOf),
    right: neighborAlternative(target, 1, columnOf),
  }
  const go = (n: OpeningNode | null) => n !== null && select(n)

  // Teclado, siempre activo: con la reproducción en marcha controla el reproductor; si no,
  // mueve la posición elegida por el árbol.
  function onKey(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if ((e.target as Element).closest('input, textarea, select')) return
    const playing: Record<string, () => void> = {
      ArrowDown: () => dispatch({ type: 'next' }),
      ArrowRight: () => dispatch({ type: 'next' }),
      ArrowUp: () => dispatch({ type: 'prev' }),
      ArrowLeft: () => dispatch({ type: 'prev' }),
      Home: () => dispatch({ type: 'first' }),
      End: () => dispatch({ type: 'last' }),
      ' ': () => dispatch({ type: 'toggle' }),
      Escape: () => dispatch({ type: 'stop' }),
    }
    const browsing: Record<string, () => void> = {
      ArrowDown: () => go(nav.next),
      ArrowUp: () => go(nav.prev),
      ArrowLeft: () => go(nav.left),
      ArrowRight: () => go(nav.right),
      Home: () => go(nav.first),
      End: () => go(nav.last),
      ' ': () => path.length > 0 && dispatch({ type: 'start', total: path.length }),
    }
    const action = (playback === null ? browsing : playing)[e.key]
    if (action) {
      e.preventDefault() // que las flechas o el espacio no hagan scroll
      action()
    }
  }
  // Sin lista de dependencias: se vuelve a registrar tras cada render, así `onKey`
  // siempre lee el estado actual (es barato: solo quita y pone un listener).
  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <main className="page opening-page">
      <nav>
        <Link to="/" className="back-link">
          ← Aperturas
        </Link>
      </nav>
      <header className="page-header">
        <h1>{data.name}</h1>
        {data.alias && <p className="alias">{data.alias}</p>}
        <p className="summary">{data.summary}</p>
      </header>

      <div className="opening-layout">
        <div className="tree-column">
          <p className="hint">
            Pulsa una posición o usa el teclado: <kbd>↑</kbd> <kbd>↓</kbd> jugada anterior y
            siguiente, <kbd>←</kbd> <kbd>→</kbd> otras jugadas posibles, <kbd>espacio</kbd> ver cómo
            se llega.
          </p>
          <OpeningTreeView
            tree={tree}
            selectedId={target.id}
            shownId={shown.id}
            playheadId={playback ? shown.id : null}
            onSelect={select}
          />
        </div>

        {/* Widget aparte a la derecha: tablero grande e información de la posición. */}
        <section className="detail">
          <Board
            position={shown.position}
            flipped={data.side === 'b'}
            lastMove={shown.move}
            className="mini"
          />
          <div className="detail-text" aria-live="polite">
            <h2>{title}</h2>
            {shown.parent !== null && <p className="current-move">{moveLabel(shown)}</p>}
            {/* Jugadas hasta la posición elegida: cada una se puede pulsar para ir a ella.
                Durante la reproducción, las que aún no se han jugado salen atenuadas. */}
            <p className="moves">
              {path.length === 0
                ? 'Posición inicial'
                : path.map((n) => (
                    <span key={n.id}>
                      {n.ply % 2 === 1 && (
                        <span className="move-number">{Math.floor(n.ply / 2) + 1}.</span>
                      )}
                      <button
                        type="button"
                        className={[
                          'move-link',
                          n === shown && 'current',
                          playback !== null && n.ply > shown.ply && 'ahead',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => select(n)}
                      >
                        {n.san}
                      </button>{' '}
                    </span>
                  ))}
            </p>
            {shown.comment && <p className="comment">{shown.comment}</p>}

            {/* Otras jugadas posibles en lugar de esta (las hermanas). */}
            {playback === null && siblings.length > 0 && (
              <div className="siblings">
                <p className="siblings-title">En lugar de {moveLabel(target)} también se juega</p>
                <div className="siblings-list">
                  {siblings.map((s) => (
                    <button key={s.id} type="button" className="sibling" onClick={() => select(s)}>
                      <Board
                        position={s.position}
                        flipped={data.side === 'b'}
                        lastMove={s.move}
                        className="mini"
                      />
                      <span className="sibling-move">{moveLabel(s)}</span>
                      <span className="sibling-name">{optionName(s)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {playback === null ? (
              <>
                {/* Moverse a mano por la línea, siempre a la vista. */}
                <div className="controls nav-controls">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => go(nav.first)}
                    disabled={nav.first === null}
                    aria-label="Al inicio"
                    title="Al inicio (Inicio)"
                  >
                    <Icon name="first" />
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => go(nav.prev)}
                    disabled={nav.prev === null}
                    aria-label="Jugada anterior"
                    title="Anterior (↑)"
                  >
                    <Icon name="prev" />
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => go(nav.next)}
                    disabled={nav.next === null}
                    aria-label="Jugada siguiente"
                    title="Siguiente (↓)"
                  >
                    <Icon name="next" />
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => go(nav.last)}
                    disabled={nav.last === null}
                    aria-label="Al final de la línea"
                    title="Al final de la línea (Fin)"
                  >
                    <Icon name="last" />
                  </button>
                </div>
                {path.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-primary play-button"
                    onClick={() => dispatch({ type: 'start', total: path.length })}
                  >
                    <span className="play-label">
                      <Icon name="play" /> Ver cómo se llega
                    </span>
                    <span className="btn-sub">{path.length} jugadas desde el inicio</span>
                  </button>
                )}
              </>
            ) : (
              <div className="player">
                <div
                  className="progress"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={playback.total}
                  aria-valuenow={playback.step}
                >
                  <div
                    className="progress-bar"
                    style={{ width: `${(playback.step / playback.total) * 100}%` }}
                  />
                </div>
                <p className="progress-text">
                  Jugada {playback.step} de {playback.total}
                  {playback.step === playback.total && ' · ¡has llegado!'}
                </p>
                <div className="controls">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => dispatch({ type: 'first' })}
                    aria-label="Al inicio"
                    title="Al inicio (Inicio)"
                  >
                    <Icon name="first" />
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => dispatch({ type: 'prev' })}
                    aria-label="Jugada anterior"
                    title="Anterior (←)"
                  >
                    <Icon name="prev" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => dispatch({ type: 'toggle' })}
                    aria-label={playback.playing ? 'Pausar' : 'Reproducir'}
                    title="Reproducir / pausar (espacio)"
                  >
                    <Icon name={playback.playing ? 'pause' : 'play'} />
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => dispatch({ type: 'next' })}
                    aria-label="Jugada siguiente"
                    title="Siguiente (→)"
                  >
                    <Icon name="next" />
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => dispatch({ type: 'last' })}
                    aria-label="Al final"
                    title="Al final (Fin)"
                  >
                    <Icon name="last" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => dispatch({ type: 'stop' })}
                    title="Cerrar (Esc)"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
