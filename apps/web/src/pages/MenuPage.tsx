// Menú principal: una tarjeta por apertura.

import { Board } from '../components/Board'
import { OPENINGS } from '../openings'
import { pathText } from '../openings/tree'
import { Link } from '../components/Link'
import './pages.css'

export function MenuPage() {
  return (
    <main className="page menu-page">
      <header className="page-header">
        <h1>chessPath</h1>
        <p className="tagline">Aprende las aperturas recorriendo sus caminos.</p>
      </header>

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
    </main>
  )
}
