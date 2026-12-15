// Partida local: dos personas juegan en el mismo dispositivo, por turnos.
//
// Toda la partida vive en el store (gameStore); esta página solo coloca el
// tablero y añade el panel con la lista de jugadas y los botones.

import { GameBoard } from '../components/GameBoard'
import { MoveList, NavControls } from '../components/GamePanel'
import { useKeyboardNavigation } from '../components/useKeyboardNavigation'
import { Link } from '../components/Link'
import { OpeningInfo } from '../components/OpeningInfo'
import { deviationAt, useOpeningDetection } from '../openings/db/useOpeningDetection'
import { localGame, useGame } from '../store/gameStore'
import './pages.css'

export function PlayPage() {
  const game = useGame(localGame, (s) => s.game)
  const newGame = useGame(localGame, (s) => s.newGame)
  const flip = useGame(localGame, (s) => s.flip)
  useKeyboardNavigation(localGame)
  // Apertura que se está jugando (sin Stockfish: solo nombres y jugadas de teoría).
  const opening = useOpeningDetection(game)
  const deviation = opening ? deviationAt(opening, game.history, game.cursor) : null

  function handleNewGame() {
    // Evita borrar una partida empezada por un clic sin querer.
    if (game.history.length > 0 && !window.confirm('¿Empezar una partida nueva?')) return
    newGame()
  }

  return (
    <main className="page play-page board-screen">
      <header className="page-header">
        <Link to="/" className="back-link">
          ← Menú
        </Link>
        <h1>Partida local</h1>
      </header>

      <div className="play-layout">
        <div className="play-board">
          <GameBoard />
        </div>

        <aside className="detail play-panel">
          <OpeningInfo
            opening={opening}
            history={game.history}
            cursor={game.cursor}
            deviation={deviation}
          />
          <MoveList
            store={localGame}
            emptyText="Empiezan las blancas. Arrastra una pieza o haz clic en ella y luego en su destino."
          />
          <NavControls store={localGame} />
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
    </main>
  )
}
