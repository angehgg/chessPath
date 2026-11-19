// Elige la pantalla según la URL.

import { GameBoard } from './components/GameBoard'
import { MenuPage } from './pages/MenuPage'
import { OpeningPage } from './pages/OpeningPage'
import { usePath } from './router'

function App() {
  const path = usePath()

  const opening = /^\/aperturas\/([\w-]+)\/?$/.exec(path)
  // `key` hace que al cambiar de apertura la página empiece de cero (selección incluida).
  if (opening?.[1]) return <OpeningPage key={opening[1]} id={opening[1]} />

  // Tablero libre de pruebas (no aparece en el menú de momento).
  if (path === '/jugar') {
    return (
      <>
        <h1>chessPath</h1>
        <GameBoard />
      </>
    )
  }

  return <MenuPage />
}

export default App
