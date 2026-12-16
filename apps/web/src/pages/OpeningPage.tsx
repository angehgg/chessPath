// Pantalla de una apertura: un tablero para practicarla jugada a jugada.
//
// - Tú mueves tu bando (`data.side`). El rival juega jugadas de la teoría: al azar,
//   o la mueves tú en el tablero («Rival: lo elijo yo»).
// - Leyenda de variantes: cada una tiene un color y se puede activar o desactivar.
//   Las que ya no se pueden alcanzar desde la posición actual se apagan.
// - «Pistas» dibuja flechas con las jugadas de la apertura desde la posición actual,
//   del color de cada variante activa que sigue viva.
// - Si juegas algo que no es de la apertura (o de la variante elegida), la casilla de
//   destino se pone en rojo, el panel lo explica y el tablero se bloquea hasta que
//   retrocedas.
// - Al acabar una variante se abre la ventana con el plan y la opción de seguir
//   contra Stockfish.
//
// - «Ver todos los movimientos» (bajo la lista de variantes) abre el árbol completo a
//   el lugar del tablero (OpeningExplorer). Al elegir una jugada, esa posición pasa al
//   tablero y el panel ofrece «Reproducir jugadas» para ver cómo se llega a ella.
//
// En el móvil, la pantalla es la de las apps de ajedrez (GameScreen.tsx): el tablero, las
// jugadas en una fila y, abajo, Variantes, Pista, Árbol y Jugar; los ajustes de variantes
// y rival van en una hoja. El árbol, sin título ni leyenda, se cierra tocando fuera. En el
// escritorio, tablero y panel.

import { currentPosition, findKing, getRules, lastEntry, type Square } from '@chesspath/engine'
import { useEffect, useId, useMemo, useState } from 'react'
import { type Arrow, Board } from '../components/Board'
import { Icon } from '../components/Icon'
import { InfoButton } from '../components/InfoButton'
import { EndOfLineDialog } from '../components/EndOfLineDialog'
import { MoveList, NavControls } from '../components/GamePanel'
import {
  ActionBar,
  type ScreenNav,
  TopBar,
  MoveStrip,
  Sheet,
} from '../components/GameScreen'
import { OpeningExplorer } from '../components/OpeningExplorer'
import { Link } from '../components/Link'
import { useIsMobile } from '../components/useIsMobile'
import { useKeyboardNavigation } from '../components/useKeyboardNavigation'
import { VsGame } from '../components/VsStockfish'
import { Truncate } from '../components/Truncate'
import { categoryOf, findOpening } from '../openings'
import {
  bookMoves,
  followBook,
  lineIds,
  passesThrough,
  pickReply,
  unionIds,
  variantColor,
} from '../openings/practice'
import { gameFromNode } from '../openings/toGame'
import { nearestName, type OpeningNode, type OpeningTree, pathText } from '../openings/tree'
import { createGameStore, type GameStore, useGame } from '../store/gameStore'
import { gameInProgress, LEVELS, type Setup, useEngine } from '../stockfish/session'
import './pages.css'

/** Milisegundos entre jugada y jugada al reproducir cómo se llega a una posición. */
const REPLAY_MS = 900

/** Milisegundos que tarda el rival en responder (para que se vea la jugada). */
const REPLY_MS = 600

/** Cómo responde el rival: al azar o eligiendo tú la jugada. */
type RivalMode = 'random' | 'choose'

/** Ajustes de la práctica (viven en la página: se conservan al jugar contra Stockfish). */
type PracticeSettings = {
  /** Variantes desactivadas en la leyenda (por nombre). Vacío = todas activas. */
  disabled: readonly string[]
  rival: RivalMode
}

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
  // `key`: al cambiar de apertura se empieza de cero.
  return <OpeningView key={id} tree={tree} />
}

function OpeningView({ tree }: { tree: OpeningTree }) {
  const { data } = tree
  const category = categoryOf(data)
  // Partida de práctica (se crea una vez; sobrevive a la partida contra Stockfish).
  const [store] = useState(() => {
    const s = createGameStore()
    s.setState({ flipped: data.side === 'b' })
    return s
  })
  const [settings, setSettings] = useState<PracticeSettings>({ disabled: [], rival: 'random' })
  // Partida contra Stockfish desde una posición de la apertura (`null` = practicando).
  const [vs, setVs] = useState<VsSession | null>(null)
  const [vsStore] = useState(createGameStore)
  // En el móvil, la barra superior de la pantalla (GameScreen) hace de cabecera.
  const mobile = useIsMobile()
  const nav: ScreenNav = { back: category.path, backLabel: category.title, title: data.name }

  /** Empieza la partida contra Stockfish desde `node`. */
  function startVs(node: OpeningNode, levelIndex: number) {
    const level = LEVELS[levelIndex] ?? LEVELS[0]!
    const game = gameFromNode(node)
    vsStore.setState({ game, selected: null, flipped: data.side === 'b' })
    setVs({ setup: { ...level, human: data.side }, node, bookPlies: game.history.length })
    window.scrollTo(0, 0)
  }

  return (
    <main className="page opening-page board-screen">
      {!mobile && (
        <>
          <nav>
            <Link to={category.path} className="back-link">
              ← {category.title}
            </Link>
          </nav>
          <header className="page-header">
            {/* Cabecera de una sola línea: nombre, alias y el botón ⓘ con la descripción.
                Cuanto menos ocupe, más grande puede ser el tablero (ver «Pantallas con
                tablero» en pages.css). */}
            <div className="title-row">
              <h1>{data.name}</h1>
              {data.alias && <p className="alias">{data.alias}</p>}
              <InfoButton text={data.summary} label="Descripción de la apertura" />
            </div>
          </header>
        </>
      )}

      {/* Solo uno de los dos está montado: así cada uno tiene su teclado (← →). */}
      {vs === null ? (
        <Practice
          tree={tree}
          store={store}
          settings={settings}
          onSettings={setSettings}
          onPlayVs={startVs}
          nav={nav}
          subtitle={data.alias}
          info={data.summary}
        />
      ) : (
        <OpeningVsGame session={vs} store={vsStore} nav={nav} onExit={() => setVs(null)} />
      )}
    </main>
  )
}

/** El tablero de práctica y su panel. */
function Practice({
  tree,
  store,
  settings,
  onSettings,
  onPlayVs,
  nav,
  subtitle,
  info,
}: {
  tree: OpeningTree
  store: GameStore
  settings: PracticeSettings
  onSettings: (s: PracticeSettings) => void
  onPlayVs: (node: OpeningNode, levelIndex: number) => void
  /** Barra superior en el móvil y el texto de su botón ⓘ. */
  nav: ScreenNav
  /** Bajo el título: el otro nombre de la apertura («Ruy López»). */
  subtitle?: string
  info: string
}) {
  const { data } = tree
  const game = useGame(store, (s) => s.game)
  const flipped = useGame(store, (s) => s.flipped)
  const selected = useGame(store, (s) => s.selected)
  const pressSquare = useGame(store, (s) => s.pressSquare)
  const releaseSquare = useGame(store, (s) => s.releaseSquare)
  const goBack = useGame(store, (s) => s.goBack)
  useKeyboardNavigation(store)

  // Escritorio: ventanita de ajustes (variantes y rival), su id y dónde se coloca.
  const optionsId = useId()
  const [optionsPos, setOptionsPos] = useState<{
    top: number
    left: number
    minWidth: number
    maxWidth: number
  }>()
  // Pistas visibles en esta posición (id del nodo). Al mover, desaparecen.
  const [hintsFor, setHintsFor] = useState<string | null>(null)
  // Final de variante cuya ventana ya se cerró (para no volver a abrirla sola).
  const [closedEndId, setClosedEndId] = useState<string | null>(null)
  // Ventana «Jugar contra la máquina desde aquí» (desde cualquier posición).
  const [vsPickerOpen, setVsPickerOpen] = useState(false)
  // Paso con el que se abre la ventana del final (el panel puede abrirla en «dificultad»).
  const [dialogStep, setDialogStep] = useState<'done' | 'level'>('done')
  // Pantalla «Todos los movimientos» (el árbol completo).
  const [explorerOpen, setExplorerOpen] = useState(false)
  // Posición elegida en el árbol (su id: las jugadas en SAN). Mientras la partida sea
  // exactamente esas jugadas, el panel ofrece reproducirlas. Al jugar otra cosa, se va.
  const [treeTarget, setTreeTarget] = useState<string | null>(null)
  // Reproducción en marcha: el tablero avanza solo, jugada a jugada.
  const [replaying, setReplaying] = useState(false)
  // Hoja con las variantes y el rival. En el móvil, las jugadas van en una fila.
  const mobile = useIsMobile()
  const [sheetOpen, setSheetOpen] = useState(false)

  // Cada variante con su color y sus posiciones (se calcula una vez por apertura).
  const variants = useMemo(
    () =>
      data.lines.map((line, i) => ({
        name: line.name,
        color: variantColor(i),
        ids: lineIds(line),
      })),
    [data],
  )
  /** Posiciones permitidas si se desactivan las variantes `disabled`. */
  const allowedFor = (disabled: readonly string[]) =>
    unionIds(variants.filter((v) => !disabled.includes(v.name)).map((v) => v.ids))
  // Posiciones que entran en la práctica: las de las variantes activas.
  // (Memorizado: si cambiara en cada render, el temporizador del rival se reiniciaría.)
  const allowed = useMemo(
    () => unionIds(variants.filter((v) => !settings.disabled.includes(v.name)).map((v) => v.ids)),
    [variants, settings.disabled],
  )

  // ¿Dónde estamos en la apertura? Solo cuentan las jugadas hasta la posición vista.
  const sans = game.history.slice(0, game.cursor).map((e) => e.san)
  const { node, offBookAt } = followBook(tree, sans, allowed)
  const wrongEntry = offBookAt === null ? null : game.history[offBookAt]
  const wrong = wrongEntry !== undefined && wrongEntry !== null
  // La jugada incorrecta, ¿es de una variante desactivada?
  const otherVariant = wrong && node.children.some((c) => c.san === wrongEntry.san)

  // Jugadas de teoría desde aquí (de la variante elegida, si hay una).
  const choices = bookMoves(node, allowed)

  const position = currentPosition(game)
  const rules = getRules('standard')
  const status = rules.status(position)
  const atTip = game.cursor === game.history.length
  const myTurn = position.turn === data.side
  const hasTheory = choices.length > 0
  // Solo se mueve en tu turno, sin error pendiente y mientras quede teoría.
  const canMove = !wrong && myTurn && hasTheory
  // Le toca al rival y aún no ha jugado (el rival «al azar» responde solo).
  const rivalTurn = !wrong && !myTurn && hasTheory && atTip
  // Modo «lo elijo yo»: en el turno del rival, mueves tú su pieza en el tablero.
  // No hace falta estar al final de la partida: si has retrocedido, se puede elegir otra.
  const choosing = !wrong && !myTurn && hasTheory && settings.rival === 'choose'
  // El tablero responde en tu turno y, si eliges tú, también en el del rival.
  // Una jugada del rival que no sea de las variantes activas cuenta como error igual.
  // (Mientras se reproduce, el tablero solo se mira.)
  const boardActive = (canMove || choosing) && !replaying

  // ¿La partida es la posición elegida en el árbol? Entonces se puede reproducir.
  const fullSans = game.history.map((e) => e.san).join(' ')
  const canReplay = treeTarget !== null && treeTarget !== '' && fullSans === treeTarget

  // Reproducción: avanza una jugada cada REPLAY_MS hasta el final de la partida.
  // Al pausar (o salir de la página) la función de limpieza para el intervalo.
  useEffect(() => {
    if (!replaying) return
    const timer = setInterval(() => {
      store.getState().goForward()
      const g = store.getState().game
      if (g.cursor >= g.history.length) setReplaying(false)
    }, REPLAY_MS)
    return () => clearInterval(timer)
  }, [replaying, store])

  /** Botón de reproducir: empieza (desde el principio si ya estaba al final) o pausa. */
  function toggleReplay() {
    if (replaying) {
      setReplaying(false)
      return
    }
    if (game.cursor >= game.history.length) store.getState().goToStart()
    setHintsFor(null)
    setReplaying(true)
  }

  // Variantes que siguen vivas: activas y que pasan por la posición actual.
  const alive = variants.filter(
    (v) => !settings.disabled.includes(v.name) && passesThrough(v.ids, node.id),
  )
  /** Variantes vivas que continúan por la jugada `n`. */
  const aliveThrough = (n: OpeningNode) => alive.filter((v) => v.ids.has(n.id))

  // En modo «al azar» el rival responde solo, tras una pausa. Si algo cambia antes
  // (p. ej. retrocedes), la función de limpieza cancela el temporizador.
  // (`choices` cambia en cada render, así que dependemos de `node` y `allowed`.)
  useEffect(() => {
    if (!rivalTurn || settings.rival !== 'random') return
    const reply = pickReply(bookMoves(node, allowed))
    if (reply?.move == null) return
    const move = reply.move
    const timer = setTimeout(() => store.getState().playMove(move), REPLY_MS)
    return () => clearTimeout(timer)
  }, [rivalTurn, settings.rival, node, allowed, store])

  const targets = useMemo(() => {
    if (!boardActive || selected === null) return new Set<Square>()
    return new Set(rules.movesFrom(position, selected).map((m) => m.to))
  }, [boardActive, rules, position, selected])

  const showHints = canMove && hintsFor === node.id
  // Flechas: tus jugadas si pides pistas, o las opciones del rival si las eliges tú.
  // Una flecha por cada variante viva que sigue por esa jugada, de su color.
  const arrows: Arrow[] =
    showHints || choosing
      ? choices.flatMap((c) =>
          c.move === null
            ? []
            : aliveThrough(c).map((v) => ({ from: c.move!.from, to: c.move!.to, color: v.color })),
        )
      : []

  const end = !wrong && atTip ? node.endOfLine : undefined
  const endDialogOpen = end !== undefined && closedEndId !== node.id

  /** Vuelve a la posición inicial para repetir la apertura. */
  function restart() {
    store.getState().newGame()
    setHintsFor(null)
    setClosedEndId(null)
  }

  /**
   * Cambia qué variantes están desactivadas. Si lo jugado hasta ahora ya no entra en
   * ninguna activa, se empieza de nuevo.
   */
  function setDisabled(disabled: readonly string[]) {
    // Solo comprobamos las jugadas correctas (hasta el error, si lo hay).
    const played = sans.slice(0, offBookAt ?? sans.length)
    if (followBook(tree, played, allowedFor(disabled)).offBookAt !== null) restart()
    onSettings({ ...settings, disabled })
  }

  /**
   * Se elige una jugada en el árbol completo: el tablero salta a esa posición.
   * Si es de una variante desactivada, se activan todas (si no, contaría como jugada
   * fuera de la apertura).
   */
  function goToTreeNode(target: OpeningNode) {
    if (target.parent !== null && !allowed.has(target.id)) onSettings({ ...settings, disabled: [] })
    store.setState({ game: gameFromNode(target), selected: null })
    setHintsFor(null)
    // Si es el final de una variante, que no salte la ventana del final: solo se mira.
    setClosedEndId(target.id)
    setTreeTarget(target.id)
    setReplaying(false)
    setExplorerOpen(false)
  }

  function toggleVariant(name: string) {
    const { disabled } = settings
    setDisabled(disabled.includes(name) ? disabled.filter((n) => n !== name) : [...disabled, name])
  }

  // Mensaje principal del panel.
  const rivalColor = data.side === 'w' ? 'negras' : 'blancas'
  let message: string
  if (wrong) message = ''
  else if (alive.length === 0) message = 'Activa al menos una variante en la leyenda.'
  else if (replaying) message = 'Así se llega a esta posición…'
  else if (end) message = `¡Has completado la ${end.name}!`
  else if (choosing)
    message = `Juega tú por las ${rivalColor}: las flechas muestran sus jugadas posibles.`
  else if (rivalTurn) message = 'El rival está pensando…'
  else if (canMove)
    message =
      game.cursor === 0 ? 'Empiezas tú: haz la primera jugada.' : 'Te toca: ¿qué jugada sigue?'
  else message = 'Usa ▶ para avanzar por la partida.'

  const dialogs = (
    <>
      {end && endDialogOpen && (
        <EndOfLineDialog
          lineName={end.name}
          plan={end.plan}
          side={data.side}
          onPlay={(level) => onPlayVs(node, level)}
          onRestart={restart}
          onClose={() => {
            setClosedEndId(node.id)
            setDialogStep('done')
          }}
          initialStep={dialogStep}
        />
      )}

      {vsPickerOpen && (
        <EndOfLineDialog
          lineName={nearestName(node) ?? data.name}
          side={data.side}
          levelOnly
          levelHint={`Desde ${startLabel(node)}, con ${data.side === 'w' ? 'blancas' : 'negras'}.`}
          onPlay={(level) => onPlayVs(node, level)}
          onRestart={restart}
          onClose={() => setVsPickerOpen(false)}
        />
      )}
    </>
  )

  // En el sitio del tablero: el tablero o, si está abierto, el árbol completo.
  const boardArea = explorerOpen ? (
    <OpeningExplorer
      tree={tree}
      variants={variants}
      initialId={node.id}
      onSelect={goToTreeNode}
      onClose={() => setExplorerOpen(false)}
      closeOnOutside={mobile}
    />
  ) : (
    <Board
      position={position}
      flipped={flipped}
      selected={boardActive ? selected : null}
      targets={targets}
      lastMove={lastEntry(game)?.move ?? null}
      checkSquare={status.inCheck ? findKing(position, position.turn) : null}
      onPress={boardActive ? pressSquare : undefined}
      onRelease={boardActive ? releaseSquare : undefined}
      arrows={arrows}
      wrongSquare={wrong ? wrongEntry.move.to : null}
    />
  )

  // Qué variantes entran en la práctica (cada una con su color).
  const variantsSetting = (
    <>
      <div className="legend-header">
        <span>Variantes</span>
        <span className="legend-bulk">
          <button type="button" className="link-button" onClick={() => setDisabled([])}>
            Todas
          </button>
          ·
          <button
            type="button"
            className="link-button"
            onClick={() => setDisabled(variants.map((v) => v.name))}
          >
            Ninguna
          </button>
        </span>
      </div>
      <ul className="legend">
        {variants.map((v) => {
          const enabled = !settings.disabled.includes(v.name)
          const reachable = passesThrough(v.ids, node.id)
          return (
            <li key={v.name} className={enabled && reachable ? '' : 'off'}>
              <label title={reachable ? undefined : 'Ya no se llega desde esta posición'}>
                <input type="checkbox" checked={enabled} onChange={() => toggleVariant(v.name)} />
                <span className="legend-swatch" style={{ background: v.color }} />
                <Truncate text={v.name} className="legend-name" />
              </label>
            </li>
          )
        })}
      </ul>
    </>
  )

  // Cómo responde el rival: al azar o lo eliges tú.
  const rivalSetting = (
    <div className="practice-setting">
      <span>Rival</span>
      <div className="choice-row" role="group" aria-label="Cómo responde el rival">
        {(
          [
            ['random', 'Al azar'],
            ['choose', 'Lo elijo yo'],
          ] as const
        ).map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            className={`btn choice${settings.rival === mode ? ' selected' : ''}`}
            aria-pressed={settings.rival === mode}
            onClick={() => onSettings({ ...settings, rival: mode })}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )

  // Lo que dice el panel: la jugada incorrecta o el mensaje, el plan y el comentario.
  const panelText = wrong ? (
    <div className="wrong-move" role="alert">
      <p>
        <strong>{wrongEntry.san}</strong>{' '}
        {otherVariant
          ? 'es de la apertura, pero de una variante desactivada.'
          : 'no es una jugada de la apertura.'}
      </p>
      <p>Retrocede una jugada para intentarlo de nuevo.</p>
      <button type="button" className="btn" onClick={goBack}>
        ◀ Retroceder
      </button>
    </div>
  ) : (
    <>
      <p className="status">{message}</p>
      {/* Al final de una variante, el plan sigue a mano en el panel. */}
      {end && (
        <div className="end-actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setDialogStep('done')
              setClosedEndId(null)
            }}
          >
            Ver el plan
          </button>
        </div>
      )}
      {node.comment && <p className="comment">{node.comment}</p>}
    </>
  )

  // Solo tras elegir una jugada en el árbol (y mientras no se juegue otra cosa).
  const replayButton = canReplay && (
    <button
      type="button"
      className={`btn replay-button${replaying ? ' active' : ''}`}
      onClick={toggleReplay}
      aria-pressed={replaying}
    >
      <span>
        <Icon name={replaying ? 'pause' : 'play'} />{' '}
        {replaying
          ? 'Pausar'
          : game.cursor > 0 && game.cursor < game.history.length
            ? 'Continuar'
            : 'Reproducir jugadas'}
      </span>
      <span className="btn-sub">
        Cómo se llega aquí (
        {game.cursor > 0 && game.cursor < game.history.length
          ? `${game.cursor} de ${game.history.length}`
          : game.history.length}{' '}
        jugadas)
      </span>
    </button>
  )

  const emptyText =
    data.side === 'w'
      ? 'Juegas con blancas: arrastra una pieza o toca una y luego su destino.'
      : 'Juegas con negras: el rival empieza.'

  // ESCRITORIO: tablero a la izquierda y el panel de la práctica a la derecha.
  if (!mobile)
    return (
      <div className="play-layout">
        {dialogs}

        {/* En el sitio del tablero: el tablero o, si está abierto, el árbol completo. */}
        <div className="play-board">{boardArea}</div>

        <aside className="detail play-panel practice-panel" aria-live="polite">
          {/* Qué se practica y cómo responde el rival: un botón compacto con el resumen
              (los colores de las variantes activas) que abre los ajustes en una ventanita
              flotante. Así el panel cabe en la altura del tablero. Usa el atributo
              `popover` del navegador: se cierra con Esc o al hacer clic fuera. */}
          <button
            type="button"
            className="btn practice-toggle"
            popoverTarget={optionsId}
            onClick={(e) => {
              // Coloca la ventanita justo debajo del botón, al menos tan ancha como él,
              // sin salirse por la derecha.
              const r = e.currentTarget.getBoundingClientRect()
              const maxWidth = Math.min(380, window.innerWidth - 16)
              const left = Math.max(8, Math.min(r.left, window.innerWidth - 8 - maxWidth))
              setOptionsPos({
                top: r.bottom + 6,
                left,
                minWidth: Math.min(r.width, maxWidth),
                maxWidth,
              })
            }}
          >
            <span className="practice-dots" aria-hidden="true">
              {variants.map((v) => (
                <span
                  key={v.name}
                  className={`legend-swatch${settings.disabled.includes(v.name) ? ' off' : ''}`}
                  style={{ background: v.color }}
                />
              ))}
            </span>
            <span className="practice-summary">
              <span>
                {variants.length - settings.disabled.length} de {variants.length} variantes
              </span>
              <span className="practice-summary-sub">
                Rival: {settings.rival === 'random' ? 'al azar' : 'lo eliges tú'}
              </span>
            </span>
            <span aria-hidden="true">▾</span>
          </button>
          <div id={optionsId} popover="auto" className="practice-popover" style={optionsPos}>
            <div className="practice-settings">
              <div className="practice-setting">
                {variantsSetting}
                {/* El esquema ramificado de toda la apertura, a pantalla completa. */}
                <button
                  type="button"
                  className="btn explorer-open"
                  onClick={() => {
                    document.getElementById(optionsId)?.hidePopover()
                    setExplorerOpen(!explorerOpen)
                  }}
                  aria-pressed={explorerOpen}
                >
                  <span className="btn-label">
                    <Icon name="tree" />
                    {explorerOpen ? 'Volver al tablero' : 'Ver todos los movimientos'}
                  </span>
                </button>
              </div>
              {rivalSetting}
            </div>
          </div>

          <Truncate as="h2" text={nearestName(node) ?? data.name} />
          {panelText}
          {replayButton}

          <button
            type="button"
            className={`btn hint-button${showHints ? ' active' : ''}`}
            onClick={() => setHintsFor(showHints ? null : node.id)}
            disabled={!canMove}
            aria-pressed={showHints}
          >
            <span className="btn-label">
              <Icon name="bulb" />
              {showHints ? 'Ocultar pistas' : 'Pistas'}
            </span>
            {showHints && (
              <span className="btn-sub">
                {choices.length === 1 ? '1 jugada posible' : `${choices.length} jugadas posibles`}
              </span>
            )}
          </button>

          <MoveList
            store={store}
            wrongIndex={wrong ? offBookAt : null}
            emptyText={
              data.side === 'w'
                ? 'Juegas con blancas: arrastra una pieza o haz clic en ella y luego en su destino.'
                : emptyText
            }
          />
          <NavControls store={store} />

          <div className="play-actions practice-actions">
            {/* Desde cualquier posición de la teoría (no tras una jugada incorrecta). */}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setVsPickerOpen(true)}
              disabled={wrong}
              title="Jugar contra la máquina desde esta posición"
            >
              <span className="btn-label">
                <Icon name="play" />
                Jugar desde aquí
              </span>
            </button>
            <button
              type="button"
              className="btn"
              onClick={restart}
              disabled={game.history.length === 0}
            >
              Empezar de nuevo
            </button>
          </div>
        </aside>
      </div>
    )

  // MÓVIL: la pantalla de las apps de ajedrez (GameScreen.tsx).
  return (
    <div className="gs-screen">
      {dialogs}
      <TopBar
        nav={nav}
        subtitle={subtitle}
        right={<InfoButton text={info} label="Descripción de la apertura" />}
      />
      {/* En el sitio del tablero: el tablero o, si está abierto, el árbol completo. */}
      <div className="gs-play">
        <div className="gs-board">{boardArea}</div>
      </div>
      <aside className="gs-side">
        <MoveStrip store={store} wrongIndex={wrong ? offBookAt : null} emptyText={emptyText} />
        <ActionBar
          actions={[
            { icon: 'layers', label: 'Variantes', onClick: () => setSheetOpen(true) },
            {
              icon: 'bulb',
              label: 'Pista',
              onClick: () => setHintsFor(showHints ? null : node.id),
              disabled: !canMove,
              active: showHints,
            },
            {
              icon: 'tree',
              label: 'Árbol',
              onClick: () => setExplorerOpen(!explorerOpen),
              active: explorerOpen,
            },
            {
              icon: 'play',
              label: 'Jugar',
              onClick: () => setVsPickerOpen(true),
              disabled: wrong,
            },
          ]}
        />
      </aside>
      {sheetOpen && (
        <Sheet title="Práctica" onClose={() => setSheetOpen(false)}>
          <div className="practice-settings">
            <div className="practice-setting">{variantsSetting}</div>
            {rivalSetting}
          </div>
          <div className="gs-sheet-buttons">
            <button
              type="button"
              className="btn"
              onClick={() => {
                restart()
                setSheetOpen(false)
              }}
              disabled={game.history.length === 0}
            >
              Empezar de nuevo
            </button>
          </div>
        </Sheet>
      )}
    </div>
  )
}

/**
 * Desde dónde empieza la partida contra la máquina, para los textos: «el final de la
 * Variante Cerrada», «la posición inicial» o las jugadas hechas («1.e4 e5 2.Nf3»).
 */
function startLabel(node: OpeningNode): string {
  if (node.endOfLine) return `el final de la ${node.endOfLine.name}`
  if (node.parent === null) return 'la posición inicial'
  return pathText(node)
}

/** Partida contra Stockfish lanzada desde una posición de la apertura. */
type VsSession = {
  setup: Setup
  /** Posición del árbol desde la que se juega. */
  node: OpeningNode
  /** Cuántas jugadas son de la variante (se muestran atenuadas). */
  bookPlies: number
}

/**
 * La partida en sí. Va en su propio componente para que el motor (`useEngine`)
 * solo se cargue mientras se juega y se cierre al volver a la apertura.
 */
function OpeningVsGame({
  session,
  store,
  nav,
  onExit,
}: {
  session: VsSession
  store: GameStore
  nav: ScreenNav
  onExit: () => void
}) {
  const engine = useEngine()
  const confirmLeave = () =>
    !gameInProgress(store, session.bookPlies) || window.confirm('¿Abandonar esta partida?')

  return (
    <VsGame
      store={store}
      engine={engine}
      setup={session.setup}
      bookPlies={session.bookPlies}
      subtitle={`Desde ${startLabel(session.node)}`}
      nav={nav}
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() => {
              if (!confirmLeave()) return
              store.setState({ game: gameFromNode(session.node), selected: null })
              if (engine.status === 'ready') engine.client.newGame().catch(() => undefined)
            }}
          >
            Repetir
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => confirmLeave() && onExit()}
          >
            Volver a la apertura
          </button>
        </>
      }
    />
  )
}
