// Menú principal: jugar (en local o contra Stockfish) o aprender aperturas (una tarjeta por apertura).

import { initialPosition } from '@chesspath/engine'
import { Board } from '../components/Board'
import { OPENINGS } from '../openings'
import { pathText } from '../openings/tree'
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
        <h2 className="menu-section-title">Aperturas</h2>
        <ul className="opening-list">
          {OPENINGS.map(({ data, nodes }) => {
            // La posición característica: el nodo que lleva el nombre de la apertura.
            const signature = [...nodes.values()].find((n) => n.name === data.name)
            const variants = data.lines.length
            return (
              <li key={data.id}>
                <Link to={`/aperturas/${data.id}`} className="opening-card">
                  {signature && (
                    <Board
                      position={signature.position}
                      flipped={data.side === 'b'}
                      lastMove={signature.move}
                      className="mini"
                    />
                  )}
                  <div className="opening-card-text">
                    <h2>{data.name}</h2>
                    {data.alias && <p className="alias">{data.alias}</p>}
                    {signature && <p className="moves">{pathText(signature)}</p>}
                    <p className="meta">
                      {variants} variantes · juegas con {data.side === 'w' ? 'blancas' : 'negras'}
                    </p>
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
