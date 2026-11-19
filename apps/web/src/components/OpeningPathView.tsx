// Vista "camino" de una apertura: una sola columna con la línea que estás
// recorriendo. Combina tres ideas:
// 1. solo tu camino (las demás ramas no se dibujan enteras),
// 2. solo los puntos clave llevan captura; los tramos rectos se pliegan,
// 3. en cada bifurcación, las otras opciones aparecen como tarjetas pequeñas.
// Arriba, la lista de variantes permite saltar a cualquiera directamente.

import { type PointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import {
  buildPathItems,
  countVariants,
  leafOf,
  lineThrough,
  optionName,
  variantList,
  variantStart,
} from '../openings/pathView'
import { moveLabel, type OpeningNode, type OpeningTree } from '../openings/tree'
import { Board } from './Board'
import './OpeningPathView.css'

type OpeningPathViewProps = {
  tree: OpeningTree
  selectedId: string
  /** Nodo mostrado durante la reproducción automática (o `null`). */
  playheadId?: string | null
  onSelect: (node: OpeningNode) => void
}

/** '1.e4 e5 2.Nf3 Nc6' para un tramo plegado. */
function movesText(nodes: OpeningNode[]): string {
  return nodes.map((n, i) => (n.ply % 2 === 1 || i === 0 ? moveLabel(n) : n.san)).join(' ')
}

export function OpeningPathView({
  tree,
  selectedId,
  playheadId = null,
  onSelect,
}: OpeningPathViewProps) {
  const selected = tree.nodes.get(selectedId) ?? tree.root
  const line = useMemo(() => lineThrough(selected), [selected])
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())

  const items = buildPathItems(line, {
    keep: new Set([selectedId, ...(playheadId ? [playheadId] : [])]),
    expanded,
    collapse: playheadId === null, // durante la reproducción no se pliega nada
  })

  // Lo ya recorrido (hasta la posición elegida) se pinta en azul.
  const onPath = new Set<string>()
  for (let n: OpeningNode | null = selected; n !== null; n = n.parent) onPath.add(n.id)

  const variants = useMemo(() => variantList(tree), [tree])
  const currentVariant = variantStart(leafOf(selected))

  function toggleFold(key: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  // Mantener a la vista el nodo activo (el de la reproducción o el elegido).
  const scrollRef = useRef<HTMLDivElement>(null)
  const focusId = playheadId ?? selectedId
  useEffect(() => {
    const box = scrollRef.current
    const el = box?.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(focusId)}"]`)
    if (!box || !el) return
    const top = el.offsetTop
    const margin = 40
    if (
      top < box.scrollTop + margin ||
      top + el.offsetHeight > box.scrollTop + box.clientHeight - margin
    ) {
      box.scrollTo({ top: top - box.clientHeight / 3, behavior: 'smooth' })
    }
  }, [focusId])

  // Arrastrar en una zona vacía desplaza la columna (con ratón; en táctil ya lo hace el navegador).
  const pan = useRef<{ pointerId: number; y: number } | null>(null)
  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || e.pointerType === 'touch') return
    if ((e.target as Element).closest('button')) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.classList.add('panning')
    pan.current = { pointerId: e.pointerId, y: e.clientY }
  }
  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const p = pan.current
    if (p === null || e.pointerId !== p.pointerId) return
    e.currentTarget.scrollTop -= e.clientY - p.y
    pan.current = { ...p, y: e.clientY }
  }
  function endPan(e: PointerEvent<HTMLDivElement>) {
    if (pan.current?.pointerId !== e.pointerId) return
    pan.current = null
    e.currentTarget.classList.remove('panning')
  }

  return (
    <div className="path-view">
      {/* Todas las variantes, para saltar directamente a cualquiera. */}
      <nav className="variant-bar" aria-label="Variantes">
        {variants.map((v) => (
          <button
            key={v.name}
            type="button"
            className={`chip${currentVariant === v.start ? ' active' : ''}`}
            onClick={() => onSelect(v.start)}
          >
            {v.name}
          </button>
        ))}
      </nav>

      <div
        ref={scrollRef}
        className="path-scroll"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPan}
        onPointerCancel={endPan}
      >
        <ol className="path">
          {items.map((item, i) => {
            const edge = [i === 0 && 'first', i === items.length - 1 && 'last']
            if (item.kind === 'collapsed') {
              const lastNode = item.nodes.at(-1)
              const done = lastNode !== undefined && onPath.has(lastNode.id)
              return (
                <li
                  key={`fold-${item.key}`}
                  className={['row', 'fold', done && 'on-path', ...edge].filter(Boolean).join(' ')}
                >
                  <span className="side left" />
                  <button
                    type="button"
                    className="fold-pill"
                    onClick={() => toggleFold(item.key)}
                    aria-expanded={false}
                    title="Mostrar estas jugadas"
                  >
                    ⋯ {item.nodes.length} jugadas
                  </button>
                  <span className="side right moves-hint">{movesText(item.nodes)}</span>
                </li>
              )
            }

            const { node, alternatives, foldKey } = item
            const isRoot = node.parent === null
            const label = isRoot ? 'Inicio' : moveLabel(node)
            const classes = [
              'row',
              onPath.has(node.id) && 'on-path',
              node.id === selectedId && 'selected',
              node.id === playheadId && 'playhead',
              ...edge,
            ]
            return (
              <li
                key={node.id || 'root'}
                className={classes.filter(Boolean).join(' ')}
                data-node-id={node.id}
              >
                {/* Izquierda: qué es esta posición. */}
                <div className="side left">
                  {node.lineName && <span className="line-name">{node.lineName}</span>}
                  {node.name && node.name !== node.lineName && (
                    <span className="pos-name">{node.name}</span>
                  )}
                  {foldKey && (
                    <button type="button" className="fold-back" onClick={() => toggleFold(foldKey)}>
                      ▴ plegar
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className="thumb-button"
                  onClick={() => onSelect(node)}
                  aria-label={`${label}${node.name ? ` (${node.name})` : ''}`}
                  aria-pressed={node.id === selectedId}
                >
                  <Board
                    position={node.position}
                    flipped={tree.data.side === 'b'}
                    lastMove={node.move}
                    className="mini thumb"
                  />
                  <span className={`move-badge ${node.ply % 2 === 1 ? 'white' : 'black'}`}>
                    {label}
                  </span>
                </button>

                {/* Derecha: las otras opciones desde aquí. */}
                <div className="side right">
                  {alternatives.length > 0 && (
                    <>
                      <span className="alt-title">o también</span>
                      {alternatives.map((alt) => {
                        const count = countVariants(alt)
                        return (
                          <button
                            key={alt.id}
                            type="button"
                            className="alt"
                            onClick={() => onSelect(alt)}
                          >
                            <span className="alt-move">{moveLabel(alt)}</span>
                            <span className="alt-name">{optionName(alt)}</span>
                            {count > 1 && <span className="alt-count">{count} variantes</span>}
                          </button>
                        )
                      })}
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
