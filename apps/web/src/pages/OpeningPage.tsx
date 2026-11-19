// Pantalla de una apertura: el esquema ramificado y el detalle del punto elegido.

import { useEffect, useReducer, useState } from 'react'
import { Board } from '../components/Board'
import { Icon } from '../components/Icon'
import { Link } from '../components/Link'
import { OpeningTreeView } from '../components/OpeningTreeView'
import { findOpening } from '../openings'
import { playbackReducer } from '../openings/playback'
import { variantNames } from '../openings/focusTree'
import { moveLabel, nearestName, type OpeningNode, pathText, pathTo } from '../openings/tree'
import './pages.css'

/** Milisegundos entre jugadas al reproducir (la primera espera menos). */
const STEP_MS = 1400
const FIRST_STEP_MS = 700

export function OpeningPage({ id }: { id: string }) {
  const tree = findOpening(id)
  // Al entrar se selecciona la posición que da nombre a la apertura.
  const initialId =
    tree === undefined
      ? ''
      : ([...tree.nodes.values()].find((n) => n.name === tree.data.name)?.id ?? '')
  const [selectedId, setSelectedId] = useState(initialId)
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

  // Teclado durante la reproducción: ← → para avanzar/retroceder, espacio para pausar.
  const active = playback !== null
  useEffect(() => {
    if (!active) return
    function onKey(e: KeyboardEvent) {
      const actions: Record<string, () => void> = {
        ArrowRight: () => dispatch({ type: 'next' }),
        ArrowLeft: () => dispatch({ type: 'prev' }),
        Home: () => dispatch({ type: 'first' }),
        End: () => dispatch({ type: 'last' }),
        ' ': () => dispatch({ type: 'toggle' }),
        Escape: () => dispatch({ type: 'stop' }),
      }
      const action = actions[e.key]
      if (action) {
        e.preventDefault() // que el espacio no haga scroll
        action()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active])

  if (tree === undefined) {
    return (
      <main className="page">
        <p>Esa apertura no existe.</p>
        <Link to="/">← Volver al menú</Link>
      </main>
    )
  }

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

  function select(node: OpeningNode) {
    setSelectedId(node.id)
    dispatch({ type: 'stop' })
  }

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
        <p className="hint">
          Pulsa una posición para ampliarla. Las opciones plegadas a los lados se despliegan al
          pulsarlas.
        </p>
        <OpeningTreeView
          tree={tree}
          selectedId={target.id}
          shownId={shown.id}
          playheadId={playback ? shown.id : null}
          onSelect={select}
          detail={
            <div className="detail-text" aria-live="polite">
              <h2>{title}</h2>
              {shown.parent !== null && <p className="current-move">{moveLabel(shown)}</p>}
              <p className="moves">
                {shown.parent === null ? 'Posición inicial' : pathText(shown)}
              </p>
              {shown.comment && <p className="comment">{shown.comment}</p>}

              {/* Otras jugadas posibles en lugar de esta (las hermanas). */}
              {playback === null && siblings.length > 0 && (
                <div className="siblings">
                  <p className="siblings-title">En lugar de {moveLabel(target)} también se juega</p>
                  <div className="siblings-list">
                    {siblings.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className="sibling"
                        onClick={() => select(s)}
                      >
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
                path.length > 0 && (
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
                )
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
          }
        />
      </div>
    </main>
  )
}
