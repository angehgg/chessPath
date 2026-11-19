// Pantalla de una apertura: el esquema ramificado y el detalle del punto elegido.

import { useState } from 'react'
import { Board } from '../components/Board'
import { OpeningMap } from '../components/OpeningMap'
import { findOpening } from '../openings'
import { moveLabel, nearestName, pathText } from '../openings/tree'
import { Link } from '../components/Link'
import './pages.css'

export function OpeningPage({ id }: { id: string }) {
  const tree = findOpening(id)
  // Al entrar se selecciona la posición que da nombre a la apertura.
  const initialId =
    tree === undefined
      ? ''
      : ([...tree.nodes.values()].find((n) => n.name === tree.data.name)?.id ?? '')
  const [selectedId, setSelectedId] = useState(initialId)

  if (tree === undefined) {
    return (
      <main className="page">
        <p>Esa apertura no existe.</p>
        <Link to="/">← Volver al menú</Link>
      </main>
    )
  }

  const { data } = tree
  const node = tree.nodes.get(selectedId) ?? tree.root
  const title = node.parent === null ? 'Posición inicial' : (nearestName(node) ?? data.name)

  return (
    <main className="page opening-page">
      <nav>
        <Link to="/" className="back-link">
          ← Aperturas
        </Link>
      </nav>
      <header className="page-header">
        <h1>{data.name}</h1>
        {data.alias && <p className="alias">{data.alias}</p>}
        <p className="summary">{data.summary}</p>
      </header>

      <OpeningMap tree={tree} selectedId={node.id} onSelect={(n) => setSelectedId(n.id)} />
      <p className="hint">Pulsa cualquier punto del esquema para ver esa posición.</p>

      <section className="detail" aria-live="polite">
        <Board
          position={node.position}
          flipped={data.side === 'b'}
          lastMove={node.move}
          className="mini"
        />
        <div className="detail-text">
          <h2>{title}</h2>
          {node.parent !== null && <p className="current-move">{moveLabel(node)}</p>}
          <p className="moves">{node.parent === null ? '—' : pathText(node)}</p>
          {node.comment && <p className="comment">{node.comment}</p>}
        </div>
      </section>
    </main>
  )
}
