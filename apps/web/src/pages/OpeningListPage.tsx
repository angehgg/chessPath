// Lista de aperturas de una categoría (Aperturas o Defensas): una tarjeta por apertura,
// agrupadas por la primera jugada de las blancas (1.e4, 1.d4 y las demás).

import { Board } from '../components/Board'
import { Link } from '../components/Link'
import { type Category, groupByFirstMove, signatureNode } from '../openings'
import { pathText } from '../openings/tree'
import './pages.css'

export function OpeningListPage({ category }: { category: Category }) {
  const groups = groupByFirstMove(category)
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

      {groups.map((group) => (
        <section key={group.title} className="menu-section">
          <h2 className="menu-section-title">{group.title}</h2>
          <ul className="opening-list">
            {group.openings.map((tree) => {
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
                      <h3>{data.name}</h3>
                      {data.alias && <p className="alias">{data.alias}</p>}
                      {signature && <p className="moves">{pathText(signature)}</p>}
                      <p className="meta">{data.lines.length} variantes</p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </main>
  )
}
