// Jugar contra Stockfish, que se ejecuta en el navegador del usuario.
//
// Dos fases:
//  1. Preparación: eliges color y nivel. Mientras tanto el motor ya se va descargando.
//  2. Partida: cuando le toca a Stockfish, le pedimos la jugada y la jugamos en el store.
//
// La partida usa su propio store (`vsGame`), separado de la partida local.

import { type Color, newGame } from '@chesspath/engine'
import { useState } from 'react'
import { Link } from '../components/Link'
import { pieceImage } from '../components/pieceImages'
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
        <VsGame
          store={vsGame}
          engine={engine}
          setup={setup}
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
        <a
          href={`${import.meta.env.BASE_URL}stockfish/Copying.txt`}
          target="_blank"
          rel="noreferrer"
        >
          GPL v3
        </a>
        . Se ejecuta en tu dispositivo.
      </p>
    </main>
  )
}

function SetupPanel({ engine, onStart }: { engine: EngineState; onStart: (s: Setup) => void }) {
  const [side, setSide] = useState<SideChoice>('w')
  const [levelIndex, setLevelIndex] = useState(DEFAULT_LEVEL)

  function start() {
    const human: Color = side === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : side
    const level = LEVELS[levelIndex]!
    onStart({ ...level, human })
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
