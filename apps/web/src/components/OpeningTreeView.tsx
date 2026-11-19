// Árbol de una apertura con el camino elegido desplegado.
// - Tronco (columna central): todas las jugadas del camino elegido, con su miniatura.
// - A los lados: las otras opciones de cada bifurcación, plegadas en una tarjeta.
//   Al pulsar una, pasa a ser el camino desplegado y la anterior se pliega.
//
// Estructura: un contenedor con scroll; dentro, un lienzo con `position: relative`
// donde cada miniatura se coloca con coordenadas absolutas, y un <svg> debajo
// que dibuja los conectores.

import { type PointerEvent, useEffect, useMemo, useRef } from 'react'
import {
  countVariants,
  type FocusCell,
  layoutFocused,
  movesToEnd,
  sideSpan,
  variantNames,
} from '../openings/focusTree'
import { moveLabel, type OpeningNode, type OpeningTree } from '../openings/tree'
import { Board } from './Board'
import './OpeningTreeView.css'

const THUMB = 120 // lado de cada miniatura (px)
const GAP_X = 100 // hueco entre columnas (ahí van los nombres)
const GAP_Y = 52 // hueco entre filas (ahí van los conectores)
const PAD = 8 // margen del árbol con los bordes del panel
const COL = THUMB + GAP_X
const ROW = THUMB + GAP_Y

/**
 * Conector de padre a hijo: baja desde el centro inferior del padre, gira en mitad
 * del hueco y entra por el centro superior del hijo (con esquinas redondeadas).
 */
function connectorPath(x1: number, y1: number, x2: number, y2: number): string {
  if (x1 === x2) return `M ${x1} ${y1} V ${y2}`
  const midY = (y1 + y2) / 2
  const r = Math.min(12, Math.abs(x2 - x1) / 2, (y2 - y1) / 2)
  const dir = x2 > x1 ? 1 : -1
  return [
    `M ${x1} ${y1}`,
    `V ${midY - r}`,
    `Q ${x1} ${midY} ${x1 + dir * r} ${midY}`,
    `H ${x2 - dir * r}`,
    `Q ${x2} ${midY} ${x2} ${midY + r}`,
    `V ${y2}`,
  ].join(' ')
}

type OpeningTreeViewProps = {
  tree: OpeningTree
  selectedId: string
  /** Nodo mostrado durante la reproducción automática (o `null`). */
  playheadId?: string | null
  onSelect: (node: OpeningNode) => void
}

export function OpeningTreeView({
  tree,
  selectedId,
  playheadId = null,
  onSelect,
}: OpeningTreeViewProps) {
  const selected = tree.nodes.get(selectedId) ?? tree.root
  const cells = useMemo(() => layoutFocused(selected), [selected])
  const byId = useMemo(() => new Map(cells.map((c) => [c.node.id, c])), [cells])
  // Columnas a cada lado: fijas para toda la apertura, así el tronco no se mueve.
  const span = useMemo(() => sideSpan(tree.root), [tree])
  // A cada lado se deja sitio para los nombres solo si ese lado tiene columnas.
  const marginLeft = PAD + (span.left > 0 ? GAP_X : 0)
  const left = (c: FocusCell) => marginLeft + (c.col + span.left) * COL
  const top = (c: FocusCell) => PAD + c.row * ROW

  const scrollRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  // Arrastre para desplazar el árbol (en un ref: no hace falta repintar al arrastrar).
  const pan = useRef<{ pointerId: number; x: number; y: number } | null>(null)

  const flipped = tree.data.side === 'b'
  const width = marginLeft + (span.left + span.right) * COL + THUMB + GAP_X + PAD
  const height = PAD * 2 + Math.max(...cells.map((c) => c.row)) * ROW + THUMB

  // Camino hasta la posición elegida y tramo ya reproducido.
  const ancestors = (id: string | null) => {
    const set = new Set<string>()
    for (let n = id === null ? null : (tree.nodes.get(id) ?? null); n !== null; n = n.parent) {
      set.add(n.id)
    }
    return set
  }
  const onPath = ancestors(selectedId)
  const played = ancestors(playheadId)

  // Mantener a la vista el nodo activo (el de la reproducción o el elegido).
  // La primera vez, sin animación y centrado.
  const focusId = playheadId ?? selectedId
  const firstScroll = useRef(true)
  useEffect(() => {
    const box = scrollRef.current
    const canvas = canvasRef.current
    const c = byId.get(focusId)
    if (!box || !canvas || !c) return
    const margin = 40
    const x = canvas.offsetLeft + marginLeft + (c.col + span.left) * COL
    const y = canvas.offsetTop + PAD + c.row * ROW
    const first = firstScroll.current
    firstScroll.current = false
    const outX =
      first || x < box.scrollLeft + margin || x + THUMB > box.scrollLeft + box.clientWidth - margin
    const outY =
      first || y < box.scrollTop + margin || y + THUMB > box.scrollTop + box.clientHeight - margin
    if (outX || outY) {
      box.scrollTo({
        left: outX ? x - box.clientWidth / 2 + THUMB / 2 : box.scrollLeft,
        top: outY ? y - box.clientHeight / 3 : box.scrollTop,
        behavior: first ? 'instant' : 'smooth',
      })
    }
  }, [focusId, byId, span, marginLeft])

  // Pulsar en una zona vacía y arrastrar mueve el árbol (solo ratón/lápiz;
  // en pantallas táctiles el navegador ya desplaza con el dedo).
  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || e.pointerType === 'touch') return
    if ((e.target as Element).closest('.tree-node')) return
    e.preventDefault() // que no seleccione texto
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.classList.add('panning')
    pan.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY }
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const p = pan.current
    if (p === null || e.pointerId !== p.pointerId) return
    e.currentTarget.scrollLeft -= e.clientX - p.x
    e.currentTarget.scrollTop -= e.clientY - p.y
    pan.current = { ...p, x: e.clientX, y: e.clientY }
  }

  function endPan(e: PointerEvent<HTMLDivElement>) {
    if (pan.current?.pointerId !== e.pointerId) return
    pan.current = null
    e.currentTarget.classList.remove('panning')
  }

  return (
    <div
      ref={scrollRef}
      className="tree-scroll"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endPan}
      onPointerCancel={endPan}
    >
      <div className="tree-pad">
        <div ref={canvasRef} className="tree-canvas" style={{ width, height }}>
          {/* 1) Conectores, por debajo de las miniaturas. */}
          <svg className="tree-links" width={width} height={height} aria-hidden="true">
            {cells.map((c) => {
              const parent = c.node.parent && byId.get(c.node.parent.id)
              if (!parent) return null
              const classes = [
                'link',
                c.folded && 'to-folded',
                onPath.has(c.node.id) && 'on-path',
                played.has(c.node.id) && 'played',
              ]
              return (
                <path
                  key={c.node.id}
                  d={connectorPath(
                    left(parent) + THUMB / 2,
                    top(parent) + THUMB,
                    left(c) + THUMB / 2,
                    top(c),
                  )}
                  className={classes.filter(Boolean).join(' ')}
                />
              )
            })}
          </svg>

          {/* 2) Miniaturas (las plegadas, con aspecto de "montón"). */}
          {cells.map((c) => {
            const { node } = c
            const isRoot = node.parent === null
            const label = isRoot ? 'Inicio' : moveLabel(node)
            const classes = [
              'tree-node',
              c.folded && 'folded',
              node.id === selectedId && 'selected',
              onPath.has(node.id) && 'on-path',
              node.id === playheadId && 'playhead',
            ]
            return (
              <button
                key={node.id || 'root'}
                type="button"
                className={classes.filter(Boolean).join(' ')}
                style={{ left: left(c), top: top(c), width: THUMB, height: THUMB }}
                onClick={() => onSelect(node)}
                aria-label={`${label}${node.name ? ` (${node.name})` : ''}${c.folded ? ', desplegar' : ''}`}
                aria-pressed={node.id === selectedId}
              >
                <Board
                  position={node.position}
                  flipped={flipped}
                  lastMove={node.move}
                  className="mini thumb"
                />
                <span className={`move-badge ${node.ply % 2 === 1 ? 'white' : 'black'}`}>
                  {label}
                </span>
              </button>
            )
          })}

          {/* 3) Textos: nombres en el tronco; nombre y tamaño de la rama en las plegadas.
              A la derecha de la miniatura, salvo las plegadas de la izquierda. */}
          {cells.map((c) => {
            const { node } = c
            const onLeft = c.col < 0
            const style = {
              left: onLeft ? left(c) - GAP_X + 6 : left(c) + THUMB + 10,
              top: top(c),
              width: GAP_X - 16,
              height: THUMB,
            }
            if (c.folded) {
              const variants = countVariants(node)
              const names = variantNames(node)
              const title = node.name ?? (names.length === 1 ? names[0] : undefined)
              return (
                <div
                  key={`name-${node.id}`}
                  className={`tree-name folded-info${onLeft ? ' on-left' : ''}`}
                  style={style}
                >
                  {title && <span className="line-name">{title}</span>}
                  {variants > 1 ? (
                    <>
                      <span className="branch-size">{variants} variantes</span>
                      <span className="branch-list">{names.join(' · ')}</span>
                    </>
                  ) : (
                    <span className="branch-size">{movesToEnd(node)} jugadas</span>
                  )}
                </div>
              )
            }
            const { name, lineName } = node
            if (name === undefined && lineName === undefined) return null
            return (
              <div key={`name-${node.id}`} className="tree-name" style={style}>
                {lineName && <span className="line-name">{lineName}</span>}
                {name && name !== lineName && <span className="pos-name">{name}</span>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
