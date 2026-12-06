// Elige la pantalla según la URL.

import { MenuPage } from './pages/MenuPage'
import { OpeningPage } from './pages/OpeningPage'
import { PlayPage } from './pages/PlayPage'
import { StockfishPage } from './pages/StockfishPage'
import { usePath } from './router'

function App() {
  const path = usePath()

  const opening = /^\/aperturas\/([\w-]+)\/?$/.exec(path)
  // `key` hace que al cambiar de apertura la página empiece de cero (selección incluida).
  if (opening?.[1]) return <OpeningPage key={opening[1]} id={opening[1]} />

  // Partida local entre dos personas en el mismo dispositivo.
  if (path === '/jugar') return <PlayPage />
  // Partida contra Stockfish, que se ejecuta en el navegador.
  if (path === '/jugar/stockfish') return <StockfishPage />

  return <MenuPage />
}

export default App
