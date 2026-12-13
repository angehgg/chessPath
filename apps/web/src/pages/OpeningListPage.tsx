// Lista de aperturas de una categoría (Aperturas o Defensas): una tarjeta por apertura.

import { Board } from '../components/Board'
import { Link } from '../components/Link'
import { type Category, openingsOf, signatureNode } from '../openings'
import { pathText } from '../openings/tree'
import './pages.css'

export function OpeningListPage({ category }: { category: Category }) {
  const openings = openingsOf(category)
  return (
    <main className="page menu-page">
      <nav>
        <Link to="/" className="back-link">
          ← Inicio
        </Link>
      </nav>
      <header className="page-header">
        <h1>{category.title}</h1>
        <p className="tagline">{category.description}</p>
      </header>

      <ul className="opening-list">
        {openings.map((tree) => {
          const { data } = tree
          const signature = signatureNode(tree)
          return (
            <li key={data.id}>
              <Link to={`${category.path}/${data.id}`} className="opening-card">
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
                  <p className="meta">{data.lines.length} variantes</p>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
