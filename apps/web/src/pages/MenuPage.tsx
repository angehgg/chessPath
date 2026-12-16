// Menú principal: aprender (aperturas con blancas o defensas con negras; cada entrada lleva
// a su lista) o jugar (en local o contra Stockfish).

import { initialPosition } from '@chesspath/engine'
import { Board } from '../components/Board'
import { CATEGORIES, type Category, groupByFirstMove, openingsOf, signatureNode } from '../openings'
import type { OpeningTree } from '../openings/tree'
import { Link } from '../components/Link'
import './pages.css'

/** Posición inicial para las miniaturas de «Jugar» (se crea una sola vez). */
const START = initialPosition()

/** Nombres que se muestran en cada tarjeta; el resto se resume en «+N más». */
const MAX_CHIPS = 8

/** Los primeros nombres de cada grupo (1.e4, 1.d4, otras), alternados: así se ve variedad. */
function featured(category: Category): OpeningTree[] {
  const groups = groupByFirstMove(category).map((g) => g.openings)
  const result: OpeningTree[] = []
  for (let i = 0; result.length < MAX_CHIPS && groups.some((g) => i < g.length); i++)
    for (const g of groups) if (i < g.length && result.length < MAX_CHIPS) result.push(g[i]!)
  return result
}

/** «Apertura Española» → «Española»: en la tarjeta ya se sabe si son aperturas o defensas. */
const shortName = (name: string) => name.replace(/^(Apertura|Defensa) /, '')

export function MenuPage() {
  const total = CATEGORIES.reduce((n, c) => n + openingsOf(c).length, 0)
  return (
    <main className="page menu-page">
      <header className="menu-hero">
        <h1>chessPath</h1>
        <p className="menu-hero-tagline">
          Aprende las aperturas de ajedrez recorriendo sus caminos.
        </p>
        <p className="menu-hero-text">
          {total} aperturas y defensas, cada una con su mapa de variantes, práctica guiada y la
          opción de seguir la partida contra Stockfish.
        </p>
      </header>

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
                    <h2>
                      {category.title} <span className="count">{openings.length}</span>
                    </h2>
                    <p className="meta">{category.description}</p>
                    <ul className="name-chips">
                      {featured(category).map((o) => (
                        <li key={o.data.id}>{shortName(o.data.name)}</li>
                      ))}
                      {openings.length > MAX_CHIPS && (
                        <li className="more">+{openings.length - MAX_CHIPS} más</li>
                      )}
                    </ul>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="menu-section">
        <h2 className="menu-section-title">Jugar</h2>
        <ul className="opening-list">
          <li>
            <Link to="/jugar" className="opening-card">
              <Board position={START} className="mini" />
              <div className="opening-card-text">
                <h2>Partida local</h2>
                <p className="meta">
                  Dos jugadores en el mismo dispositivo, con contador de piezas y análisis de
                  Stockfish al terminar.
                </p>
              </div>
            </Link>
          </li>
          <li>
            <Link to="/jugar/stockfish" className="opening-card">
              <Board position={START} flipped className="mini" />
              <div className="opening-card-text">
                <h2>Jugar contra Stockfish</h2>
                <p className="meta">
                  El motor más fuerte del mundo, en tu navegador. Seis niveles, de Iniciado (1350
                  Elo) a sin límites.
                </p>
              </div>
            </Link>
          </li>
        </ul>
      </section>
    </main>
  )
}
