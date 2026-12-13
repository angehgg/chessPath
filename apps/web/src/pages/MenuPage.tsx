// Menú principal: jugar (en local o contra Stockfish) o aprender (aperturas con blancas o
// defensas con negras; cada entrada lleva a su lista).

import { initialPosition } from '@chesspath/engine'
import { Board } from '../components/Board'
import { CATEGORIES, openingsOf, signatureNode } from '../openings'
import { Link } from '../components/Link'
import './pages.css'

/** Posición inicial para las miniaturas de «Jugar» (se crea una sola vez). */
const START = initialPosition()

export function MenuPage() {
  return (
    <main className="page menu-page">
      <header className="page-header">
        <h1>chessPath</h1>
        <p className="tagline">Aprende las aperturas recorriendo sus caminos.</p>
      </header>

      <section className="menu-section">
        <h2 className="menu-section-title">Jugar</h2>
        <ul className="opening-list">
          <li>
            <Link to="/jugar" className="opening-card">
              <Board position={START} className="mini" />
              <div className="opening-card-text">
                <h2>Partida local</h2>
                <p className="meta">Dos jugadores en el mismo dispositivo, con todas las reglas.</p>
              </div>
            </Link>
          </li>
          <li>
            <Link to="/jugar/stockfish" className="opening-card">
              <Board position={START} flipped className="mini" />
              <div className="opening-card-text">
                <h2>Jugar contra Stockfish</h2>
                <p className="meta">
                  El motor más fuerte del mundo, en tu navegador. Elige entre 5 niveles, de 1350 a
                  2500 Elo.
                </p>
              </div>
            </Link>
          </li>
        </ul>
      </section>

      <section className="menu-section">
        <h2 className="menu-section-title">Aprender</h2>
        <ul className="opening-list">
          {CATEGORIES.map((category) => {
            const openings = openingsOf(category)
            // Miniatura: la posición característica de la primera apertura de la lista.
            const first = openings[0]
            const signature = first && signatureNode(first)
            return (
              <li key={category.path}>
                <Link to={category.path} className="opening-card">
                  <Board
                    position={signature?.position ?? START}
                    flipped={category.side === 'b'}
                    lastMove={signature?.move}
                    className="mini"
                  />
                  <div className="opening-card-text">
                    <h2>{category.title}</h2>
                    <p className="meta">{category.description}</p>
                    <p className="moves">{openings.map((o) => o.data.name).join(' · ')}</p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </main>
  )
}
