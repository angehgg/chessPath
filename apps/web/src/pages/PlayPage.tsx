// Partida local: dos personas juegan en el mismo dispositivo, por turnos.
//
// Usa la misma pantalla que «Jugar contra Stockfish» (VsGame) pero sin rival: las dos
// personas mueven y Stockfish solo ANALIZA. Así hay lo mismo que allí: barra de
// evaluación, mejores jugadas, verificar jugadas, «Terminar y analizar» con el resumen,
// opciones, apertura detectada y el contador de piezas de cada bando.
//
// La partida vive en su store (`localGame`): se conserva al salir y volver.

import { Link } from '../components/Link'
import { useIsMobile } from '../components/useIsMobile'
import { VsGame } from '../components/VsStockfish'
import { gameInProgress, useEngine } from '../stockfish/session'
import { localGame, useGame } from '../store/gameStore'
import './pages.css'

export function PlayPage() {
  // El motor solo para analizar (se carga al entrar y se cierra al salir).
  const engine = useEngine()
  const newGame = useGame(localGame, (s) => s.newGame)
  const mobile = useIsMobile()

  function handleNewGame() {
    // Evita borrar una partida empezada por un clic sin querer.
    if (gameInProgress(localGame) && !window.confirm('¿Empezar una partida nueva?')) return
    newGame()
    if (engine.status === 'ready') engine.client.newGame().catch(() => undefined)
  }

  return (
    <main className="page play-page board-screen">
      {/* En el móvil, la barra superior de la pantalla (GameScreen) hace de cabecera. */}
      {!mobile && (
        <header className="page-header">
          <Link to="/" className="back-link">
            ← Menú
          </Link>
          <h1>Partida local</h1>
        </header>
      )}

      <VsGame
        store={localGame}
        engine={engine}
        nav={{ back: '/', backLabel: 'Menú', title: 'Partida local' }}
        actions={
          <button type="button" className="btn btn-primary" onClick={handleNewGame}>
            Nueva partida
          </button>
        }
      />
    </main>
  )
}
