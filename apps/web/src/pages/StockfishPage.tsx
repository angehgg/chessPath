// Jugar contra Stockfish, que se ejecuta en el navegador del usuario.
//
// Dos fases:
//  1. Preparación: eliges color y nivel. Mientras tanto el motor ya se va descargando.
//  2. Partida: cuando le toca a Stockfish, le pedimos la jugada y la jugamos en el store.
//
// La partida usa su propio store (`vsGame`), separado de la partida local.

import { type Color, currentPosition, getRules, newGame, toFen } from '@chesspath/engine'
import { useEffect, useState } from 'react'
import { GameBoard } from '../components/GameBoard'
import { MoveList, NavControls } from '../components/GamePanel'
import { useKeyboardNavigation } from '../components/useKeyboardNavigation'
import { Link } from '../components/Link'
import { pieceImage } from '../components/pieceImages'
import { createGameStore, useGame } from '../store/gameStore'
import { chooseProfile, detectCapabilities } from '../stockfish/capabilities'
import { type SearchOptions, StockfishClient } from '../stockfish/client'
import { uciToMove } from '../stockfish/uci'
import './pages.css'

// Miniaturas de los niveles. Vite convierte cada `import` de un SVG en su URL.
import aficionadoImg from '../assets/levels/aficionado.svg'
import avanzadoImg from '../assets/levels/avanzado.svg'
import granMaestroImg from '../assets/levels/gran-maestro.svg'
import iniciadoImg from '../assets/levels/iniciando.svg'
import maestroImg from '../assets/levels/maestro.svg'

const vsGame = createGameStore()

/**
 * Niveles: uno por miniatura, con Elos intermedios. Stockfish no baja de 1320
 * con `UCI_LimitStrength`. `elo: null` sería fuerza máxima (de momento no se usa).
 */
const LEVELS: readonly { label: string; elo: number | null; image: string }[] = [
  { label: 'Iniciado', elo: 1350, image: iniciadoImg },
  { label: 'Aficionado', elo: 1600, image: aficionadoImg },
  { label: 'Avanzado', elo: 1900, image: avanzadoImg },
  { label: 'Maestro', elo: 2200, image: maestroImg },
  { label: 'Gran maestro', elo: 2500, image: granMaestroImg },
]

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

/** Si Stockfish contesta en 20 ms parece un robot: esperamos al menos esto. */
const MIN_THINK_MS = 600

type SideChoice = Color | 'random'

type EngineState =
  | { status: 'loading' }
  | { status: 'ready'; client: StockfishClient }
  | { status: 'error'; message: string }

type Setup = { human: Color; elo: number | null; label: string; image: string }

export function StockfishPage() {
  const engine = useEngine()
  const [setup, setSetup] = useState<Setup | null>(null)

  return (
    <main className="page play-page">
      <header className="page-header">
        <Link to="/" className="back-link">
          ← Menú
        </Link>
        <h1>Jugar contra Stockfish</h1>
      </header>

      {setup === null ? (
        <SetupPanel
          engine={engine}
          onStart={(s) => {
            // Partida nueva, y tablero girado si juegas con negras. Se hace ANTES de
            // mostrar la partida para que Stockfish no piense sobre la anterior.
            vsGame.setState({ game: newGame(), selected: null, flipped: s.human === 'b' })
            // Si el motor ya está listo, que olvide la partida anterior. (Si falla,
            // lo notaremos al pedirle la primera jugada.)
            if (engine.status === 'ready') engine.client.newGame().catch(() => undefined)
            setSetup(s)
          }}
        />
      ) : (
        <VsGame engine={engine} setup={setup} onNewGame={() => setSetup(null)} />
      )}

      <p className="credits">
        Motor:{' '}
        <a href="https://github.com/official-stockfish/Stockfish" target="_blank" rel="noreferrer">
          Stockfish
        </a>{' '}
        (versión WebAssembly de{' '}
        <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noreferrer">
          stockfish.js
        </a>
        ), con licencia{' '}
        <a href={`${import.meta.env.BASE_URL}stockfish/Copying.txt`} target="_blank" rel="noreferrer">
          GPL v3
        </a>
        . Se ejecuta en tu dispositivo.
      </p>
    </main>
  )
}

/**
 * Arranca el motor al entrar en la página y lo cierra al salir.
 * `alive` evita usar un motor que llega cuando la página ya se ha cerrado
 * (en desarrollo, React monta los efectos dos veces a propósito para detectarlo).
 */
function useEngine(): EngineState {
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

function EngineBadge({ engine }: { engine: EngineState }) {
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

function SetupPanel({ engine, onStart }: { engine: EngineState; onStart: (s: Setup) => void }) {
  const [side, setSide] = useState<SideChoice>('w')
  const [levelIndex, setLevelIndex] = useState(1)

  function start() {
    const human: Color = side === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : side
    const level = LEVELS[levelIndex]!
    onStart({ human, elo: level.elo, label: level.label, image: level.image })
  }

  const sides: { value: SideChoice; label: string }[] = [
    { value: 'w', label: 'Blancas' },
    { value: 'random', label: 'Al azar' },
    { value: 'b', label: 'Negras' },
  ]

  return (
    <section className="detail setup-panel">
      <fieldset>
        <legend>Juegas con</legend>
        <div className="choice-row">
          {sides.map((s) => (
            <button
              key={s.value}
              type="button"
              className={`btn choice side-choice${side === s.value ? ' selected' : ''}`}
              aria-pressed={side === s.value}
              onClick={() => setSide(s.value)}
            >
              {s.value === 'random' ? (
                <span className="side-icon random" aria-hidden="true">
                  ?
                </span>
              ) : (
                <img className="side-icon" src={pieceImage({ color: s.value, type: 'k' })} alt="" />
              )}
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Nivel de Stockfish</legend>
        <div className="choice-grid level-grid">
          {LEVELS.map((level, i) => (
            <button
              key={level.label}
              type="button"
              className={`btn choice level-choice${levelIndex === i ? ' selected' : ''}`}
              aria-pressed={levelIndex === i}
              onClick={() => setLevelIndex(i)}
            >
              <img className="level-image" src={level.image} alt="" />
              <span className="level-text">
                <span className="level-name">{level.label}</span>
                <span className="btn-sub">
                  {level.elo === null ? 'sin límite' : `${level.elo} Elo`}
                </span>
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <EngineBadge engine={engine} />

      <button
        type="button"
        className="btn btn-primary start-button"
        onClick={start}
        disabled={engine.status === 'error'}
      >
        Empezar partida
      </button>
    </section>
  )
}

function VsGame({
  engine,
  setup,
  onNewGame,
}: {
  engine: EngineState
  setup: Setup
  onNewGame: () => void
}) {
  const game = useGame(vsGame, (s) => s.game)
  const flip = useGame(vsGame, (s) => s.flip)
  const [engineError, setEngineError] = useState(false)
  useKeyboardNavigation(vsGame)

  const client = engine.status === 'ready' ? engine.client : null
  const engineColor: Color = setup.human === 'w' ? 'b' : 'w'
  const position = currentPosition(game)
  const over = getRules('standard').status(position).result !== 'ongoing'
  const atEnd = game.cursor === game.history.length
  // A Stockfish le toca si estamos al final de la partida (no rebobinados), es su
  // turno y la partida no ha terminado. "Está pensando" no hace falta guardarlo en
  // un estado: se deduce de lo anterior.
  const engineTurn = atEnd && !over && position.turn === engineColor
  const thinking = engineTurn && client !== null && !engineError

  useEffect(() => {
    const pos = currentPosition(game)
    const isEngineTurn =
      game.cursor === game.history.length &&
      getRules('standard').status(pos).result === 'ongoing' &&
      pos.turn === engineColor
    if (client === null || !isEngineTurn) return

    // `cancelled` se activa si algo cambia antes de que conteste (el usuario
    // rebobina, empieza otra partida, sale de la página...).
    let cancelled = false
    const started = performance.now()

    client
      .bestMove(toFen(pos), searchOptions(setup.elo))
      .then(async (uci) => {
        const wait = MIN_THINK_MS - (performance.now() - started)
        if (wait > 0) await new Promise((r) => setTimeout(r, wait))
        if (cancelled || uci === null) return
        // Validamos la jugada con NUESTRO motor antes de jugarla.
        const move = uciToMove(pos, uci)
        if (move) vsGame.getState().playMove(move)
      })
      .catch(() => {
        if (!cancelled) setEngineError(true)
      })

    return () => {
      cancelled = true
      client.stop() // que deje de pensar en una posición que ya no interesa
    }
  }, [client, game, engineColor, setup.elo])

  function handleNewGame() {
    if (game.history.length > 0 && !over && !window.confirm('¿Abandonar esta partida?')) return
    onNewGame()
  }

  let note: string | null = null
  if (engineError) note = 'Stockfish ha dejado de responder. Empieza otra partida.'
  else if (engine.status === 'error') note = engine.message
  else if (engine.status === 'loading') note = 'Cargando el motor…'
  else if (thinking) note = 'Stockfish está pensando…'
  else if (!over && !atEnd && position.turn === engineColor)
    note = 'Estás viendo una jugada anterior. Ve al final para seguir.'

  return (
    <div className="play-layout">
      <div className="play-board">
        <GameBoard store={vsGame} canMove={!engineTurn && position.turn === setup.human} />
      </div>

      <aside className="detail play-panel">
        {/* El rival: la miniatura y el Elo del nivel elegido. */}
        <div className="opponent">
          <img className="opponent-image" src={setup.image} alt="" />
          <div>
            <p className="opponent-name">Stockfish · {setup.label}</p>
            <p className="opponent-meta">
              {setup.elo === null ? 'Sin límite' : `${setup.elo} Elo`} · juegas con{' '}
              {setup.human === 'w' ? 'blancas' : 'negras'}
            </p>
          </div>
        </div>
        <p
          className={`engine-note${engineError || engine.status === 'error' ? ' error' : ''}`}
          role="status"
        >
          {note ?? '\u00a0'}
        </p>
        <MoveList
          store={vsGame}
          emptyText={
            setup.human === 'w' ? 'Te toca: empiezas tú.' : 'Stockfish juega con blancas y empieza.'
          }
        />
        <NavControls store={vsGame} />
        <div className="play-actions">
          <button type="button" className="btn" onClick={flip}>
            Girar tablero
          </button>
          <button type="button" className="btn btn-primary" onClick={handleNewGame}>
            Nueva partida
          </button>
        </div>
      </aside>
    </div>
  )
}
