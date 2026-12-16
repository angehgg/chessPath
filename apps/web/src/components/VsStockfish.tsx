// Piezas para jugar contra Stockfish, compartidas por la página «Jugar contra
// Stockfish» y por el final de variante de las aperturas:
//
// - `LevelPicker`: el selector de nivel con miniaturas.
// - `EngineBadge`: estado del motor (cargando, listo, error).
// - `VsGame`: la partida en sí (tablero + panel). Recibe el store de la partida,
//   así cada pantalla tiene la suya.
//
// Niveles, `useEngine` y utilidades: stockfish/session.ts.

import {
  type Color,
  currentPosition,
  type Game,
  getRules,
  moveToSan,
  toFen,
} from '@chesspath/engine'
import { type ReactNode, useEffect, useState } from 'react'
import { materialOf } from '../analysis/material'
import { CATEGORIES, type MoveReview, reviewMoves } from '../analysis/review'
import { useGameReview } from '../analysis/useGameReview'
import { formatScore, whiteScore } from '../analysis/score'
import { useLiveEvals } from '../analysis/useLiveEval'
import { deviationAt, useOpeningDetection } from '../openings/db/useOpeningDetection'
import { type GameStore, useGame } from '../store/gameStore'
import type { SearchOptions } from '../stockfish/client'
import type { Score } from '../stockfish/parse'
import { type EngineState, LEVELS, type Setup } from '../stockfish/session'
import { uciToMove } from '../stockfish/uci'
import { useVsSettings } from '../stockfish/vsSettings'
import { CapturedPieces } from './CapturedPieces'
import { EvalBar } from './EvalBar'
import { GameBoard } from './GameBoard'
import { MoveList, NavControls } from './GamePanel'
import { Icon } from './Icon'
import {
  ActionBar,
  type ScreenNav,
  TopBar,
  MoveStrip,
  Sheet,
} from './GameScreen'
import { OptionsDialog, OptionsList } from './OptionsDialog'
import { ReviewDialog } from './ReviewDialog'
import { OpeningInfo } from './OpeningInfo'
import { pieceImage } from './pieceImages'
import { useIsMobile } from './useIsMobile'
import { useKeyboardNavigation } from './useKeyboardNavigation'

/**
 * Límites de búsqueda. Limitamos sobre todo por NODOS, para que la fuerza sea la
 * misma en un PC y en un móvil (el dispositivo solo cambia cuánto tarda). El
 * tiempo es un tope de seguridad para que en un móvil lento no se eternice.
 */
function searchOptions(elo: number | null): SearchOptions {
  return elo === null
    ? { elo: null, nodes: 3_000_000, movetimeMs: 5_000 }
    : { elo, nodes: 1_000_000, movetimeMs: 2_000 }
}

/** Color de la flecha con la mejor jugada al revisar la partida. */
const BEST_ARROW = '#16a34a'

/** Color de la flecha del análisis en tiempo real. */
const LIVE_ARROW = '#2563eb'

/** Si Stockfish contesta en 20 ms parece un robot: esperamos al menos esto. */
const MIN_THINK_MS = 600

/** Con «Verificar jugadas»: tiempo mínimo para leer el veredicto de tu jugada. */
const VERDICT_THINK_MS = 1_500

export function EngineBadge({ engine }: { engine: EngineState }) {
  if (engine.status === 'loading') return <p className="engine-badge">Cargando el motor…</p>
  if (engine.status === 'error') return <p className="engine-badge error">{engine.message}</p>
  const { client } = engine
  const threads = client.profile.threads
  return (
    <p className="engine-badge">
      {client.name} · {threads} {threads === 1 ? 'hilo' : 'hilos'}
    </p>
  )
}

/** Rejilla de niveles con su miniatura. `value` es el índice en `LEVELS`. */
export function LevelPicker({
  value,
  onChange,
}: {
  value: number
  onChange: (index: number) => void
}) {
  return (
    <div className="choice-grid level-grid">
      {LEVELS.map((level, i) => (
        <button
          key={level.label}
          type="button"
          className={`btn choice level-choice${level.image === null ? ' unlimited' : ''}${value === i ? ' selected' : ''}`}
          aria-pressed={value === i}
          onClick={() => onChange(i)}
        >
          {level.image !== null && <img className="level-image" src={level.image} alt="" />}
          <span className="level-text">
            <span className="level-name">{level.label}</span>
            <span className="btn-sub">
              {level.elo === null ? 'Máxima fuerza' : `${level.elo} Elo`}
            </span>
          </span>
        </button>
      ))}
    </div>
  )
}

type VsGameProps = {
  store: GameStore
  engine: EngineState
  /**
   * Color y nivel de la partida contra Stockfish. Sin `setup`, es una PARTIDA LOCAL:
   * dos personas mueven las dos piezas y Stockfish solo analiza (barra, mejores
   * jugadas, veredictos, resumen final), sin jugar.
   */
  setup?: Setup
  /**
   * Jugadas del principio que no forman parte de la partida, sino de la teoría
   * (al jugar desde el final de una variante). Se muestran atenuadas.
   */
  bookPlies?: number
  /** Texto bajo el rival, p. ej. «Desde: Variante Cerrada». */
  subtitle?: string
  /** Botones propios de cada pantalla (nueva partida, volver al árbol...). */
  actions: ReactNode
  /**
   * Barra superior en el móvil: a dónde vuelve y el título. En el móvil la pantalla
   * es otra (GameScreen.tsx) y la página no pinta su cabecera.
   */
  nav: ScreenNav
}

export function VsGame({
  store,
  engine,
  setup,
  bookPlies = 0,
  subtitle,
  actions,
  nav,
}: VsGameProps) {
  const game = useGame(store, (s) => s.game)
  const flip = useGame(store, (s) => s.flip)
  const flipped = useGame(store, (s) => s.flipped)
  const goTo = useGame(store, (s) => s.goTo)
  const [engineError, setEngineError] = useState(false)
  const [settings, updateSetting] = useVsSettings()
  const [optionsOpen, setOptionsOpen] = useState(false)
  // Móvil: hoja «Opciones» con lo que no cabe (interruptor, opciones y acciones).
  const mobile = useIsMobile()
  const [sheetOpen, setSheetOpen] = useState(false)
  // Interruptor «Stockfish»: apagado, el motor no juega y mueves tú las dos piezas
  // (para probar otra jugada del rival). Al encenderlo, si le toca, vuelve a jugar.
  const [engineOn, setEngineOn] = useState(true)
  useKeyboardNavigation(store)

  const local = setup === undefined
  // En la partida local no hay rival: Stockfish nunca juega.
  const engineActive = engineOn && !local
  // Bando de la persona (en la local, el de abajo por defecto: blancas).
  const human: Color = setup?.human ?? 'w'
  const elo = setup?.elo ?? null

  const client = engine.status === 'ready' ? engine.client : null
  const engineColor: Color = human === 'w' ? 'b' : 'w'
  const rules = getRules('standard')
  const position = currentPosition(game)
  const status = rules.status(position)
  const over = status.result !== 'ongoing'
  const atEnd = game.cursor === game.history.length

  // ¿Ha terminado la partida? Por mate/ahogado en la ÚLTIMA posición, o porque la
  // persona pulsó «Terminar y analizar» (se guarda qué historial se terminó: si
  // empieza otra partida, el historial es otro y vuelve a estar en juego).
  const finalPosition = game.history.at(-1)?.position ?? game.initial
  const finalStatus = rules.status(finalPosition)
  const [stoppedHistory, setStoppedHistory] = useState<Game['history'] | null>(null)
  const ended = finalStatus.result !== 'ongoing' || stoppedHistory === game.history

  // A Stockfish le toca si estamos al final de la partida (no rebobinados), es su
  // turno y la partida no ha terminado. "Está pensando" no hace falta guardarlo en
  // un estado: se deduce de lo anterior.
  const engineTurn = engineActive && atEnd && !over && !ended && position.turn === engineColor

  // --- Evaluador: al terminar, Stockfish analiza la partida a fuerza máxima. ---
  const review = useGameReview(client, game, bookPlies, ended)
  // Historial cuyo resumen se cerró (para no volver a abrirlo solo).
  const [closedSummary, setClosedSummary] = useState<Game['history'] | null>(null)
  const summaryOpen = ended && closedSummary !== game.history
  // --- Análisis en tiempo real ---
  // Qué posiciones evaluar, la más urgente primero:
  //  1. la del tablero (barra y mejor jugada);
  //  2. con «Verificar jugadas», las de la partida que falten, de la última hacia
  //     atrás (la jugada i se juzga con la posición de antes y la de después).
  // Al terminar la partida ya no hace falta lo 2: lo hace el análisis completo.
  const fen = toFen(position)
  const positions = [game.initial, ...game.history.map((e) => e.position)]
  const wanted: string[] = []
  if (engineTurn) {
    // Le toca al rival: solo lo justo para el veredicto de tu última jugada (la
    // posición de después y la de antes). Con eso listo, la caché no pide nada más
    // y el rival tiene el motor para él solo.
    if (settings.liveReview && game.history.length > bookPlies)
      wanted.push(fen, toFen(positions[positions.length - 2]!))
  } else {
    if (settings.evalBar || settings.showBest || settings.liveReview) wanted.push(fen)
    if (settings.liveReview && !ended)
      for (let i = positions.length - 1; i >= Math.min(bookPlies, positions.length - 1); i--)
        wanted.push(toFen(positions[i]!))
  }
  // Al salir de la teoría: la jugada hecha y las de teoría, para compararlas
  // (lo último de la lista: es lo menos urgente).
  const opening = useOpeningDetection(game)
  const deviation = opening ? deviationAt(opening, game.history, game.cursor) : null
  if (deviation && !engineTurn && deviation.book.length > 0)
    for (const p of [deviation.played, ...deviation.book]) wanted.push(toFen(p.position))
  // El motor es uno: no le pedimos nada mientras analiza la partida terminada.
  const cache = useLiveEvals(client, wanted, !(ended && review.status === 'running'))
  const currentEval = cache.get(fen) ?? null

  // Jugadas: las del análisis completo si ya está; si no, las verificadas en vivo.
  // Una jugada se puede juzgar si están evaluadas la posición de antes y la de
  // después (o la de después es mate/ahogado: no necesita motor).
  let moves: readonly (MoveReview | undefined)[] | null = null
  if (review.status === 'done') moves = review.moves
  else if (settings.liveReview) {
    const evals = positions.map((p) => cache.get(toFen(p)) ?? null)
    const ready = (i: number) =>
      evals[i] !== null || rules.status(positions[i]!).result !== 'ongoing'
    moves = reviewMoves(game.initial, game.history, evals, bookPlies).map((m, i) =>
      i < bookPlies || (evals[i] !== null && ready(i + 1)) ? m : undefined,
    )
  }
  // Con «Verificar jugadas», Stockfish no contesta hasta tener el veredicto de tu
  // jugada: así lo ves en el tablero antes de que llegue su respuesta.
  const last = game.history.length - 1
  const verdictPending =
    settings.liveReview &&
    engineTurn &&
    client !== null &&
    last >= bookPlies &&
    moves !== null &&
    moves[last] === undefined
  const thinking = engineTurn && client !== null && !engineError && !verdictPending

  // Con veredicto, un poco más de pausa para que dé tiempo a leerlo.
  const minThink = settings.liveReview ? VERDICT_THINK_MS : MIN_THINK_MS
  useEffect(() => {
    const pos = currentPosition(game)
    const isEngineTurn =
      engineActive &&
      !ended &&
      game.cursor === game.history.length &&
      getRules('standard').status(pos).result === 'ongoing' &&
      pos.turn === engineColor
    if (client === null || !isEngineTurn || verdictPending) return

    // `cancelled` se activa si algo cambia antes de que conteste (el usuario
    // rebobina, empieza otra partida, sale de la página...).
    let cancelled = false
    const started = performance.now()

    client
      .bestMove(toFen(pos), searchOptions(elo))
      .then(async (uci) => {
        const wait = minThink - (performance.now() - started)
        if (wait > 0) await new Promise((r) => setTimeout(r, wait))
        if (cancelled || uci === null) return
        // Validamos la jugada con NUESTRO motor antes de jugarla.
        const move = uciToMove(pos, uci)
        if (move) store.getState().playMove(move)
      })
      .catch(() => {
        if (!cancelled) setEngineError(true)
      })

    return () => {
      cancelled = true
      client.stop() // que deje de pensar en una posición que ya no interesa
    }
  }, [client, game, ended, engineActive, engineColor, elo, store, verdictPending, minThink])

  // La jugada que se está viendo (la que llevó a la posición del tablero) y su análisis.
  const shownMove = moves && game.cursor > 0 ? moves[game.cursor - 1] : undefined
  const shownEntry = game.cursor > 0 ? game.history[game.cursor - 1] : undefined

  let resultText = 'Partida terminada'
  if (finalStatus.result === 'checkmate')
    resultText = `Jaque mate: ganan las ${finalPosition.turn === 'w' ? 'negras' : 'blancas'}`
  else if (finalStatus.result === 'stalemate') resultText = 'Tablas por ahogado'

  // Marcador en el tablero: la casilla de destino de la jugada vista, con su categoría.
  const marker =
    shownMove && shownEntry
      ? {
          square: shownEntry.move.to,
          symbol: CATEGORIES[shownMove.category].symbol,
          color: CATEGORIES[shownMove.category].color,
          label: CATEGORIES[shownMove.category].name,
        }
      : null
  // Tu última jugada, si no es la que se ve (p. ej. Stockfish ya ha contestado y el
  // tablero muestra su respuesta): para enseñar su veredicto también.
  let yourIndex = -1
  for (let i = game.cursor - 2; i >= bookPlies; i--) {
    if (positions[i]!.turn === human) {
      yourIndex = i
      break
    }
  }
  // (En la partida local no hay «tu jugada»: juegan los dos bandos.)
  const yourMove =
    !local && yourIndex >= 0 && shownMove?.color !== human ? moves?.[yourIndex] : undefined

  // Si no fue la mejor, una flecha con lo que habría jugado Stockfish (desde la
  // posición anterior: por eso se dibuja sobre el tablero de después, como pista).
  // Solo al revisar la partida terminada: mientras se juega, solo el veredicto.
  const bestMove =
    ended && shownMove?.best && missedBest(shownMove)
      ? uciToMove(
          game.cursor > 1 ? game.history[game.cursor - 2]!.position : game.initial,
          shownMove.best.uci,
        )
      : null
  const arrows = bestMove ? [{ from: bestMove.from, to: bestMove.to, color: BEST_ARROW }] : []

  // «Mostrar mejores jugadas»: la de la posición del tablero, en flecha azul.
  // (No en una partida terminada sin rebobinar: ya no hay nada que jugar.)
  const suggestion =
    settings.showBest && currentEval?.bestMove && !over
      ? uciToMove(position, currentEval.bestMove)
      : null
  if (suggestion) arrows.push({ from: suggestion.from, to: suggestion.to, color: LIVE_ARROW })
  const suggestionSan = suggestion ? moveToSan(position, suggestion) : undefined

  // Barra: la evaluación más reciente que haya, de la posición del tablero o de
  // alguna anterior (mientras llega la nueva, se queda donde estaba).
  let barScore: Score | null = null
  let barText: string | undefined
  for (let i = game.cursor; i >= 0 && barScore === null; i--) {
    const score = cache.get(toFen(positions[i]!))?.score
    if (score) barScore = whiteScore(score, positions[i]!.turn)
  }
  // En mate/ahogado no hay evaluación del motor: la deducimos.
  if (status.result === 'checkmate') {
    barScore = { kind: 'mate', value: position.turn === 'w' ? -1 : 1 }
    barText = position.turn === 'w' ? '0-1' : '1-0'
  } else if (status.result === 'stalemate') {
    barScore = { kind: 'cp', value: 0 }
    barText = '½'
  }

  // Sin «deshacer», solo se juega desde la última posición (mirar atrás sí se puede).
  // Con Stockfish apagado se mueven las dos piezas.
  // En la partida local, siempre (mover estando atrás corta las jugadas de después).
  const canMove =
    !ended &&
    (local ||
      (!engineTurn && (position.turn === human || !engineOn) && (atEnd || settings.allowTakeback)))

  const annotations = moves?.map((m) =>
    m
      ? {
          symbol: CATEGORIES[m.category].symbol,
          color: CATEGORIES[m.category].color,
          label: CATEGORIES[m.category].name,
        }
      : undefined,
  )

  let note: string | null = null
  if (engineError) note = 'Stockfish ha dejado de responder. Empieza otra partida.'
  else if (engine.status === 'error') note = engine.message
  else if (engine.status === 'loading') note = 'Cargando el motor…'
  else if (ended && review.status === 'running')
    note = `Analizando la partida… (${review.done} de ${review.total})`
  else if (ended) note = resultText
  else if (verdictPending) note = 'Comprobando tu jugada…'
  else if (thinking) note = 'Stockfish está pensando…'
  else if (local) {
    if (!over && !atEnd)
      note = 'Estás viendo una jugada anterior: si mueves, se borran las de después.'
    else if (!over) note = `Juegan las ${position.turn === 'w' ? 'blancas' : 'negras'}.`
  } else if (!engineOn && !over) note = 'Stockfish apagado: mueves tú las dos piezas.'
  else if (!over && !atEnd && (position.turn === engineColor || !settings.allowTakeback))
    note = 'Estás viendo una jugada anterior. Ve al final para seguir.'

  // Las tiras de los jugadores. El tablero empieza girado si juegas con negras, así
  // que normalmente el rival va arriba; si lo giras, se cambian de sitio.
  const opponentOnTop = flipped === (human === 'b')
  // Contador de piezas de la posición que se está viendo (también al rebobinar).
  const material = materialOf(position)
  // En la partida local, cada tira es un bando: «Blancas» y «Negras».
  const colorStrip = (color: Color): PlayerStripProps => ({
    image: pieceImage({ color, type: 'k' }),
    name: color === 'w' ? 'Blancas' : 'Negras',
    meta: '',
    captured: <CapturedPieces material={material} by={color} />,
  })
  const opponentStrip: PlayerStripProps = setup
    ? {
        image: setup.image,
        name: setup.label,
        meta: `Stockfish · ${elo === null ? 'sin límite' : `${elo} Elo`}`,
        captured: <CapturedPieces material={material} by={engineColor} />,
      }
    : colorStrip(engineColor)
  const humanStrip: PlayerStripProps = local
    ? colorStrip(human)
    : {
        image: pieceImage({ color: human, type: 'k' }),
        name: 'Tú',
        meta: human === 'w' ? 'blancas' : 'negras',
        captured: <CapturedPieces material={material} by={human} />,
      }

  function finishAndReview() {
    if (!window.confirm('¿Terminar la partida y analizarla?')) return
    setStoppedHistory(game.history)
    setClosedSummary(null)
  }

  /** Cierra el resumen y va a la primera jugada propia para revisarla. */
  function startReview() {
    setClosedSummary(game.history)
    goTo(Math.min(bookPlies + 1, game.history.length))
  }

  const dialogs = (
    <>
      {optionsOpen && (
        <OptionsDialog
          settings={settings}
          onChange={updateSetting}
          onClose={() => setOptionsOpen(false)}
        />
      )}
      {summaryOpen && (
        <ReviewDialog
          result={resultText}
          review={review}
          human={human}
          labels={local ? ['Blancas', 'Negras'] : undefined}
          onReview={startReview}
          onClose={() => setClosedSummary(game.history)}
        />
      )}
    </>
  )

  // Interruptor: un checkbox con aspecto de interruptor (`role="switch"` hace que los
  // lectores de pantalla lo anuncien como tal).
  const engineSwitch = local ? null : (
    <label
      className="switch"
      title={engineOn ? 'Apagar Stockfish y mover sus piezas' : 'Encender Stockfish'}
    >
      <input
        type="checkbox"
        role="switch"
        checked={engineOn}
        onChange={(e) => setEngineOn(e.target.checked)}
        aria-label="Stockfish juega"
      />
      <span className="switch-track" aria-hidden="true" />
    </label>
  )

  // Mensajes: el aviso de estado y el análisis (sugerencia y veredictos).
  const messages = (
    <>
      <p
        className={`engine-note${engineError || engine.status === 'error' ? ' error' : ''}${note === null ? ' empty' : ''}`}
        role="status"
      >
        {note ?? '\u00a0'}
      </p>
      {/* «Mostrar mejores jugadas»: evaluación y mejor jugada del tablero. */}
      {settings.showBest && !over && (
        <p className="live-analysis">
          {currentEval?.score ? (
            <>
              <strong className="live-score">
                {formatScore(whiteScore(currentEval.score, position.turn))}
              </strong>
              {suggestionSan && (
                <>
                  {' '}
                  · Mejor: <strong>{suggestionSan}</strong> (flecha azul)
                </>
              )}
            </>
          ) : (
            <span className="hint">
              {engineTurn ? 'En pausa: juega Stockfish.' : 'Buscando la mejor jugada…'}
            </span>
          )}
        </p>
      )}

      {/* «Verificar jugadas»: la jugada vista aún no tiene veredicto. */}
      {settings.liveReview &&
        !verdictPending &&
        !shownMove &&
        shownEntry &&
        game.cursor > bookPlies && (
          <p className="hint live-analysis">
            Comprobando <strong>{shownEntry.san}</strong>…
          </p>
        )}

      {/* Revisión: qué tal fue la jugada que se está viendo... */}
      {shownMove && shownEntry && (
        <MoveVerdict
          review={shownMove}
          san={shownEntry.san}
          who={
            local
              ? shownMove.color === 'w'
                ? 'blancas'
                : 'negras'
              : shownMove.color === human
                ? 'tuya'
                : 'Stockfish'
          }
          arrow={bestMove !== null}
        />
      )}
      {/* ...y tu última jugada, si el tablero ya muestra la respuesta de Stockfish. */}
      {yourMove && (
        <MoveVerdict
          review={yourMove}
          san={game.history[yourIndex]!.san}
          who="tu jugada anterior"
          onShow={ended ? () => goTo(yourIndex + 1) : undefined}
        />
      )}
    </>
  )

  const emptyText = local
    ? 'Empiezan las blancas. Arrastra una pieza o haz clic en ella y luego en su destino.'
    : human === 'w'
      ? 'Te toca: empiezas tú.'
      : 'Stockfish juega con blancas y empieza.'

  const topStrip = opponentOnTop ? opponentStrip : humanStrip
  const bottomStrip = opponentOnTop ? humanStrip : opponentStrip
  const board = <GameBoard store={store} canMove={canMove} marker={marker} arrows={arrows} />

  // ESCRITORIO: tablero a la izquierda y el panel de la partida a la derecha.
  if (!mobile)
    return (
      <div className="play-layout vs-layout">
        {dialogs}

        {/* Tablero entre dos tiras con los jugadores (como en chess.com): arriba el
            bando de arriba del tablero y abajo el de abajo; al girarlo, se cambian. */}
        <div className="vs-board-area">
          <PlayerStrip className="strip-top" {...topStrip} />
          {settings.evalBar && <EvalBar score={barScore} flipped={flipped} text={barText} />}
          <div className="play-board">{board}</div>
          <PlayerStrip className="strip-bottom" {...bottomStrip} />
        </div>

        <aside className="detail play-panel vs-panel">
          {/* Cabecera: título, de dónde sale la partida y los botones de icono. */}
          <header className="vs-header">
            <div className="vs-title-row">
              <h2 className="vs-title">{local ? 'Análisis' : 'Juega vs. Stockfish'}</h2>
              {engineSwitch}
              <button
                type="button"
                className="icon-button"
                onClick={flip}
                aria-label="Girar tablero"
                title="Girar tablero"
              >
                <Icon name="flip" />
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => setOptionsOpen(true)}
                aria-label="Opciones de la partida"
                title="Opciones de la partida"
              >
                <Icon name="gear" />
              </button>
            </div>
            {subtitle && <p className="vs-subtitle">{subtitle}</p>}
          </header>

          {/* Mensajes, de ALTURA FIJA: el aviso de estado y el análisis (sugerencia y
              veredictos). Así el panel no cambia de tamaño cuando aparecen o se van. */}
          <div
            className={`vs-messages${settings.liveReview || settings.showBest || ended ? ' with-analysis' : ''}`}
          >
            {messages}
          </div>

          {/* Las jugadas: la apertura detectada, la lista (ocupa el espacio que sobre) y
              la navegación debajo. */}
          <section className="vs-moves" aria-label="Jugadas">
            <OpeningInfo
              opening={opening}
              history={game.history}
              cursor={game.cursor}
              deviation={deviation}
              evals={cache}
            />
            <MoveList
              store={store}
              bookPlies={bookPlies}
              annotations={annotations}
              emptyText={emptyText}
            />
            {bookPlies > 0 && <p className="hint book-hint">En gris, las jugadas de la variante.</p>}
            <NavControls store={store} />
          </section>

          {/* Acciones de la partida, en una fila. */}
          <footer className="vs-footer play-actions">
            {ended ? (
              <button type="button" className="btn" onClick={() => setClosedSummary(null)}>
                Ver resumen
              </button>
            ) : (
              <button
                type="button"
                className="btn"
                onClick={finishAndReview}
                disabled={game.history.length <= bookPlies}
              >
                Terminar y analizar
              </button>
            )}
            {actions}
          </footer>
        </aside>
      </div>
    )

  // MÓVIL: la pantalla de las apps de ajedrez (GameScreen.tsx).
  return (
    <div className="gs-screen">
      {dialogs}
      <TopBar nav={nav} subtitle={subtitle} />
      {settings.evalBar && <EvalBar score={barScore} flipped={false} text={barText} horizontal />}

      {/* Tablero entre dos tiras con los jugadores: arriba el bando de arriba del
          tablero y abajo el de abajo; al girarlo, se cambian. */}
      <div className="gs-play">
        <PlayerStrip className="strip-top" {...topStrip} />
        <div className="gs-board">{board}</div>
        <PlayerStrip className="strip-bottom" {...bottomStrip} />
      </div>

      <aside className="gs-side">
        <MoveStrip
          store={store}
          bookPlies={bookPlies}
          annotations={annotations}
          emptyText={emptyText}
        />
        <ActionBar
          actions={[
            { icon: 'menu', label: 'Opciones', onClick: () => setSheetOpen(true) },
            { icon: 'flip', label: 'Girar', onClick: flip },
            {
              icon: 'bulb',
              label: 'Pista',
              onClick: () => updateSetting('showBest', !settings.showBest),
              active: settings.showBest,
            },
            ended
              ? { icon: 'chart', label: 'Resumen', onClick: () => setClosedSummary(null) }
              : {
                  icon: 'chart',
                  label: 'Analizar',
                  onClick: finishAndReview,
                  disabled: game.history.length <= bookPlies,
                },
          ]}
        />
      </aside>

      {sheetOpen && (
        <Sheet title="Opciones" onClose={() => setSheetOpen(false)}>
          {engineSwitch && (
            <div className="gs-sheet-row">
              <span>
                Stockfish juega
                <small>Apágalo para mover tú sus piezas.</small>
              </span>
              {engineSwitch}
            </div>
          )}
          <OptionsList settings={settings} onChange={updateSetting} />
          <div className="gs-sheet-buttons">{actions}</div>
        </Sheet>
      )}
    </div>
  )
}

type PlayerStripProps = {
  image: string | null
  name: string
  meta: string
  /** Piezas capturadas y ventaja de material (ver CapturedPieces). */
  captured: ReactNode
}

/** Tira de un jugador encima o debajo del tablero: miniatura, nombre y un dato. */
function PlayerStrip({
  image,
  name,
  meta,
  captured,
  className,
}: PlayerStripProps & { className: string }) {
  return (
    <div className={`player-strip ${className}`}>
      {image !== null && <img className="player-strip-image" src={image} alt="" />}
      <span className="player-strip-name">{name}</span>
      <span className="player-strip-meta">{meta}</span>
      {captured}
    </div>
  )
}

/** ¿Había una jugada claramente mejor? (Si fue la mejor o de teoría, no.) */
function missedBest(m: MoveReview): boolean {
  return m.best !== null && m.category !== 'best' && m.category !== 'book'
}

/**
 * Recuadro con el veredicto de una jugada: «?! e4: imprecisión (tuya)» y, si había
 * algo mejor, cuál era. `arrow`: la flecha verde está en el tablero; `onShow`: botón
 * para ir a esa jugada (y ver allí la flecha).
 */
function MoveVerdict({
  review,
  san,
  who,
  arrow = false,
  onShow,
}: {
  review: MoveReview
  san: string
  who: string
  arrow?: boolean
  onShow?: () => void
}) {
  const category = CATEGORIES[review.category]
  return (
    <div className="move-verdict" style={{ borderColor: category.color }}>
      <p>
        <span className="review-symbol" style={{ background: category.color }}>
          {category.symbol}
        </span>
        <span>
          <strong>{san}</strong>: {category.name.toLowerCase()} ({who})
        </span>
      </p>
      {missedBest(review) && review.best && (
        <p className="hint">
          <span>
            Mejor era <strong>{review.best.san}</strong>
            {arrow && ' (flecha verde)'}.
          </span>
          {onShow && (
            <button type="button" className="link-button" onClick={onShow}>
              Verla en el tablero
            </button>
          )}
        </p>
      )}
    </div>
  )
}
