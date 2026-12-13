// Elige la pantalla según la URL.

import { CATEGORIES } from './openings'
import { MenuPage } from './pages/MenuPage'
import { OpeningListPage } from './pages/OpeningListPage'
import { OpeningPage } from './pages/OpeningPage'
import { PlayPage } from './pages/PlayPage'
import { StockfishPage } from './pages/StockfishPage'
import { usePath } from './router'

function App() {
  const path = usePath()

  // Listas: '/aperturas' (con blancas) y '/defensas' (con negras).
  const list = CATEGORIES.find((c) => path.replace(/\/$/, '') === c.path)
  if (list) return <OpeningListPage category={list} />

  // Una apertura: '/aperturas/espanola', '/defensas/siciliana'...
  const opening = /^\/(?:aperturas|defensas)\/([\w-]+)\/?$/.exec(path)
  // `key` hace que al cambiar de apertura la página empiece de cero (selección incluida).
  if (opening?.[1]) return <OpeningPage key={opening[1]} id={opening[1]} />

  // Partida local entre dos personas en el mismo dispositivo.
  if (path === '/jugar') return <PlayPage />
  // Partida contra Stockfish, que se ejecuta en el navegador.
  if (path === '/jugar/stockfish') return <StockfishPage />

  return <MenuPage />
}

export default App
