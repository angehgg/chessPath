// Árbol vertical de una apertura: cada jugada es una miniatura del tablero,
// unidas por conectores. Sustituye al antiguo mapa horizontal (OpeningMap).
//
// Estructura: un contenedor con scroll; dentro, un lienzo con `position: relative`
// donde cada miniatura se coloca con coordenadas absolutas, y un <svg> debajo
// que dibuja los conectores.

import { type PointerEvent, useEffect, useMemo, useRef } from 'react'
import { layoutTree, type TreeCell } from '../openings/layout'
import { moveLabel, type OpeningNode, type OpeningTree } from '../openings/tree'
import { Board } from './Board'
import './OpeningTreeView.css'

const THUMB = 120 // lado de cada miniatura (px)
const GAP_X = 100 // hueco entre columnas (ahí van los nombres de las variantes)
const GAP_Y = 52 // hueco entre filas (ahí van los conectores)
const PAD = 24
const COL = THUMB + GAP_X
const ROW = THUMB + GAP_Y

const left = (c: TreeCell) => PAD + c.col * COL
const top = (c: TreeCell) => PAD + c.row * ROW

/**
 * Conector de padre a hijo: baja desde el centro inferior del padre, gira en mitad
 * del hueco y entra por el centro superior del hijo (con esquinas redondeadas).
 */
function connectorPath(parent: TreeCell, child: TreeCell): string {
  const x1 = left(parent) + THUMB / 2
  const y1 = top(parent) + THUMB
  const x2 = left(child) + THUMB / 2
  const y2 = top(child)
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
  const cells = useMemo(() => layoutTree(tree.root), [tree])
  const byId = useMemo(() => new Map(cells.map((c) => [c.node.id, c])), [cells])
  const scrollRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  // Arrastre para desplazar el árbol. Se guarda en un ref (no en estado) porque no
  // hace falta repintar nada mientras se arrastra: solo se mueve el scroll.
  const pan = useRef<{ pointerId: number; x: number; y: number } | null>(null)

  const flipped = tree.data.side === 'b'
  const width = PAD * 2 + Math.max(...cells.map((c) => c.col)) * COL + THUMB + GAP_X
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

  // Al abrir, centrar la posición elegida (sin animación). `centered` recuerda que
  // ya se hizo, para que el efecto no vuelva a centrar cada vez que cambia algo.
  const centered = useRef(false)
  useEffect(() => {
    const box = scrollRef.current
    const canvas = canvasRef.current
    const c = byId.get(selectedId)
    if (centered.current || !box || !canvas || !c) return
    centered.current = true
    box.scrollTo({
      left: canvas.offsetLeft + left(c) + THUMB / 2 - box.clientWidth / 2,
      top: canvas.offsetTop + top(c) - box.clientHeight / 3,
    })
  }, [selectedId, byId])

  // Mantener a la vista el nodo activo (el de la reproducción o el elegido).
  const focusId = playheadId ?? selectedId
  useEffect(() => {
    const box = scrollRef.current
    const canvas = canvasRef.current
    const c = byId.get(focusId)
    if (!box || !canvas || !c) return
    const margin = 40
    // Posición de la miniatura dentro del área con scroll (el lienzo tiene márgenes).
    const x = canvas.offsetLeft + left(c)
    const y = canvas.offsetTop + top(c)
    const outX =
      x < box.scrollLeft + margin || x + THUMB > box.scrollLeft + box.clientWidth - margin
    const outY = y < box.scrollTop + margin || y + THUMB > box.scrollTop + box.clientHeight - margin
    if (outX || outY) {
      box.scrollTo({
        left: outX ? x - box.clientWidth / 2 + THUMB / 2 : box.scrollLeft,
        top: outY ? y - box.clientHeight / 3 : box.scrollTop,
        behavior: 'smooth',
      })
    }
  }, [focusId, byId])

  // Pulsar en una zona vacía (no en una miniatura) y arrastrar mueve el árbol.
  // En pantallas táctiles el navegador ya desplaza con el dedo, así que solo ratón/lápiz.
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
      {/* Márgenes laterales de medio panel: así cualquier miniatura se puede centrar. */}
      <div className="tree-pad">
        <div ref={canvasRef} className="tree-canvas" style={{ width, height }}>
          {/* 1) Conectores, por debajo de las miniaturas. */}
          <svg className="tree-links" width={width} height={height} aria-hidden="true">
            {cells.map((c) => {
              const parent = c.node.parent && byId.get(c.node.parent.id)
              if (!parent) return null
              const classes = [
                'link',
                onPath.has(c.node.id) && 'on-path',
                played.has(c.node.id) && 'played',
              ]
              return (
                <path
                  key={c.node.id}
                  d={connectorPath(parent, c)}
                  className={classes.filter(Boolean).join(' ')}
                />
              )
            })}
          </svg>

          {/* 2) Miniaturas. */}
          {cells.map((c) => {
            const { node } = c
            const isRoot = node.parent === null
            const label = isRoot ? 'Inicio' : moveLabel(node)
            const classes = [
              'tree-node',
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
                aria-label={`${label}${node.name ? ` (${node.name})` : ''}`}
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

          {/* 3) Nombres de posiciones y variantes, a la derecha de su miniatura. */}
          {cells.map((c) => {
            const { name, lineName } = c.node
            if (name === undefined && lineName === undefined) return null
            return (
              <div
                key={`name-${c.node.id}`}
                className="tree-name"
                style={{
                  left: left(c) + THUMB + 10,
                  top: top(c),
                  width: GAP_X - 16,
                  height: THUMB,
                }}
              >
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
