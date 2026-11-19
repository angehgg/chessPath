// Vista en columnas de una apertura (como el Finder de macOS).
// Cada columna = las opciones en una bifurcación; al elegir una aparece la siguiente.
// En la opción elegida se ven sus jugadas, y cada una se puede pulsar.

import { useEffect, useMemo, useRef } from 'react'
import { buildColumns, type Segment } from '../openings/columns'
import { moveLabel, type OpeningNode, type OpeningTree } from '../openings/tree'
import { Board } from './Board'
import './OpeningColumnsView.css'

type OpeningColumnsViewProps = {
  tree: OpeningTree
  selectedId: string
  /** Nodo mostrado durante la reproducción automática (o `null`). */
  playheadId?: string | null
  onSelect: (node: OpeningNode) => void
}

/** Etiqueta corta de una jugada dentro de una lista: '4.Ba4', 'Nf6' (o '4…Nf6' si va primera). */
function shortLabel(node: OpeningNode, first: boolean): string {
  if (node.parent === null) return 'Inicio'
  return node.ply % 2 === 1 || first ? moveLabel(node) : node.san
}

function movesText(seg: Segment): string {
  const moves = seg.nodes.filter((n) => n.parent !== null)
  return moves.map((n, i) => shortLabel(n, i === 0)).join(' ')
}

export function OpeningColumnsView({
  tree,
  selectedId,
  playheadId = null,
  onSelect,
}: OpeningColumnsViewProps) {
  const selected = tree.nodes.get(selectedId) ?? tree.root
  const columns = useMemo(() => buildColumns(tree.root, selected), [tree, selected])
  const flipped = tree.data.side === 'b'

  // Al aparecer una columna nueva, desplazar para que se vea.
  const scrollRef = useRef<HTMLDivElement>(null)
  const depth = columns.length
  useEffect(() => {
    const last = scrollRef.current?.querySelectorAll('.column')[depth - 1]
    last?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
  }, [depth])

  return (
    <div ref={scrollRef} className="columns-scroll">
      <div className="columns">
        {columns.map((column, i) => (
          <section key={column.after?.id ?? 'inicio'} className="column">
            <h3 className="column-title">
              {column.after === null ? (
                'Desde el inicio'
              ) : (
                <>
                  Tras <span className="mono">{moveLabel(column.after)}</span>
                  <span className="column-count">{column.items.length} opciones</span>
                </>
              )}
            </h3>
            <ul className="column-items">
              {column.items.map((seg, j) => {
                const active = column.active === j
                const isLast = active && i === columns.length - 1
                const classes = [
                  'option',
                  active && 'active',
                  active && seg.end.id === selectedId && 'at-end',
                  isLast && 'last-active',
                ]
                return (
                  <li key={seg.start.id || 'root'} className={classes.filter(Boolean).join(' ')}>
                    <button type="button" className="option-main" onClick={() => onSelect(seg.end)}>
                      <Board
                        position={seg.end.position}
                        flipped={flipped}
                        lastMove={seg.end.move}
                        className="mini option-thumb"
                      />
                      <span className="option-text">
                        <span className="option-title">{seg.title ?? movesText(seg)}</span>
                        {seg.title !== undefined && (
                          <span className="option-moves">{movesText(seg)}</span>
                        )}
                        <span className="option-meta">
                          {seg.end.children.length > 0
                            ? `${seg.variants} variantes`
                            : 'Final de la variante'}
                        </span>
                      </span>
                      {seg.end.children.length > 0 && (
                        <span className="option-chevron" aria-hidden="true">
                          ›
                        </span>
                      )}
                    </button>

                    {/* En la opción elegida, cada jugada se puede pulsar. */}
                    {active && (
                      <div className="option-steps" aria-label="Jugadas">
                        {seg.nodes.map((n, k) => (
                          <button
                            key={n.id || 'root'}
                            type="button"
                            className={[
                              'step',
                              n.id === selectedId && 'selected',
                              n.id === playheadId && 'playhead',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                            onClick={() => onSelect(n)}
                            title={n.name ?? n.comment}
                          >
                            {shortLabel(n, k === 0 || (k === 1 && seg.nodes[0]?.parent === null))}
                          </button>
                        ))}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
