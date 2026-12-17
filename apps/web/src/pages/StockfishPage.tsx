// Jugar contra Stockfish, que se ejecuta en el navegador del usuario.
//
// Dos fases:
//  1. Preparación: eliges color y nivel. Mientras tanto el motor ya se va descargando.
//  2. Partida: cuando le toca a Stockfish, le pedimos la jugada y la jugamos en el store.
//
// La partida usa su propio store (`vsGame`), separado de la partida local.
// En la preparación se puede importar una partida (PGN de lichess o chess.com):
// entonces se sigue jugando contra Stockfish desde su última posición.

import { type Color, type Game, newGame } from '@chesspath/engine'
import { useState } from 'react'
import { ImportPgnDialog } from '../components/ImportPgnDialog'
import { Link } from '../components/Link'
import { pieceImage } from '../components/pieceImages'
import { useIsMobile } from '../components/useIsMobile'
import { EngineBadge, LevelPicker, VsGame } from '../components/VsStockfish'
import {
  DEFAULT_LEVEL,
  type EngineState,
  gameInProgress,
  LEVELS,
  type Setup,
  useEngine,
} from '../stockfish/session'
import { createGameStore } from '../store/gameStore'
import './pages.css'

const vsGame = createGameStore()

type SideChoice = Color | 'random'

export function StockfishPage() {
  const engine = useEngine()
  const [setup, setSetup] = useState<Setup | null>(null)
  // En el móvil, durante la partida, la barra superior (GameScreen) hace de cabecera.
  const mobile = useIsMobile()

  return (
    <main className={`page play-page${setup === null ? '' : ' board-screen'}`}>
      {(setup === null || !mobile) && (
        <header className="page-header">
          <Link to="/" className="back-link">
            ← Menú
          </Link>
          <h1>Jugar contra Stockfish</h1>
        </header>
      )}

      {setup === null ? (
        <SetupPanel
          engine={engine}
          onStart={(s, imported) => {
            // Partida nueva (o la importada), y tablero girado si juegas con negras. Se
            // hace ANTES de mostrarla para que Stockfish no piense sobre la anterior.
            vsGame.setState({
              game: imported ?? newGame(),
              selected: null,
              flipped: s.human === 'b',
              rulesId: 'standard',
            })
            // Si el motor ya está listo, que olvide la partida anterior. (Si falla,
            // lo notaremos al pedirle la primera jugada.)
            if (engine.status === 'ready') engine.client.newGame().catch(() => undefined)
            setSetup(s)
          }}
        />
      ) : (
        <VsGame
          store={vsGame}
          engine={engine}
          setup={setup}
          nav={{ back: '/', backLabel: 'Menú', title: 'Contra Stockfish' }}
          actions={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (gameInProgress(vsGame) && !window.confirm('¿Abandonar esta partida?')) return
                setSetup(null)
              }}
            >
              Nueva partida
            </button>
          }
        />
      )}
    </main>
  )
}

type SetupPanelProps = {
  engine: EngineState
  /** `imported`: la partida importada desde la que seguir, si se importó una. */
  onStart: (s: Setup, imported: Game | null) => void
}

/** Partida importada y quiénes la jugaron (para enseñarlo en la preparación). */
type Imported = { game: Game; label: string }

function SetupPanel({ engine, onStart }: SetupPanelProps) {
  const [side, setSide] = useState<SideChoice>('w')
  const [levelIndex, setLevelIndex] = useState(DEFAULT_LEVEL)
  const [imported, setImported] = useState<Imported | null>(null)
  const [importOpen, setImportOpen] = useState(false)

  function start() {
    const human: Color = side === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : side
    const level = LEVELS[levelIndex]!
    onStart({ ...level, human }, imported?.game ?? null)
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
        <LevelPicker value={levelIndex} onChange={setLevelIndex} />
      </fieldset>

      <fieldset>
        <legend>Desde una partida (opcional)</legend>
        {imported === null ? (
          <div className="imported-game">
            <p className="hint">
              Importa una partida de lichess o chess.com y sigue jugándola contra Stockfish.
            </p>
            <button type="button" className="btn" onClick={() => setImportOpen(true)}>
              Importar partida
            </button>
          </div>
        ) : (
          <div className="imported-game">
            <p>{imported.label}</p>
            <button type="button" className="btn" onClick={() => setImported(null)}>
              Quitar
            </button>
          </div>
        )}
      </fieldset>

      {importOpen && (
        <ImportPgnDialog
          onImport={({ game, headers }) => {
            const plies = game.history.length
            const players =
              headers['White'] && headers['Black']
                ? `${headers['White']} – ${headers['Black']}`
                : null
            const moves = `${plies} ${plies === 1 ? 'jugada' : 'jugadas'}`
            setImported({
              game,
              label: players ? `${players} (${moves})` : `Partida importada (${moves})`,
            })
          }}
          onClose={() => setImportOpen(false)}
        />
      )}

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
