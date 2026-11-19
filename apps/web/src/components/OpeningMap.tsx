// El esquema ramificado de una apertura, dibujado con SVG.
//
// Disposición (como un mapa de metro, de izquierda a derecha):
// - columna = número de media jugada (el tiempo avanza hacia la derecha),
// - fila = cada hoja (final de variante) ocupa una fila nueva; un nodo interior
//   se queda en la fila de su primer hijo, así la línea principal es recta.

import { useEffect, useMemo, useRef } from 'react'
import { moveLabel, type OpeningNode, type OpeningTree } from '../openings/tree'
import './OpeningMap.css'

const COL = 76 // ancho de columna (px)
const ROW = 78 // alto de fila (px)
const PAD_X = 28
const PAD_Y = 30
const LABEL_SPACE = 170 // hueco a la derecha para los nombres de las variantes

type Placed = { node: OpeningNode; x: number; y: number }

function layout(root: OpeningNode): Placed[] {
  const placed: Placed[] = []
  let nextRow = 0
  function visit(node: OpeningNode): number {
    let row: number
    if (node.children.length === 0) {
      row = nextRow++
    } else {
      const rows = node.children.map(visit)
      row = rows[0] ?? nextRow
    }
    placed.push({ node, x: PAD_X + node.ply * COL, y: PAD_Y + row * ROW })
    return row
  }
  visit(root)
  return placed
}

/** Curva suave de un nodo a otro (recta si están en la misma fila). */
function edgePath(a: Placed, b: Placed): string {
  if (a.y === b.y) return `M ${a.x} ${a.y} L ${b.x} ${b.y}`
  const mid = (a.x + b.x) / 2
  return `M ${a.x} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x} ${b.y}`
}

/** Parte un nombre en dos líneas como mucho ('Defensa Morphy' → ['Defensa', 'Morphy']). */
function splitName(name: string): string[] {
  const words = name.split(' ')
  if (words.length <= 1) return words
  const half = Math.ceil(words.length / 2)
  return [words.slice(0, half).join(' '), words.slice(half).join(' ')]
}

type OpeningMapProps = {
  tree: OpeningTree
  selectedId: string
  /** Nodo que se está mostrando durante la reproducción automática (o `null`). */
  playheadId?: string | null
  onSelect: (node: OpeningNode) => void
}

export function OpeningMap({ tree, selectedId, playheadId = null, onSelect }: OpeningMapProps) {
  const placed = useMemo(() => layout(tree.root), [tree])
  const byId = useMemo(() => new Map(placed.map((p) => [p.node.id, p])), [placed])
  const containerRef = useRef<HTMLDivElement>(null)

  // Si el nodo activo queda fuera de la parte visible del mapa, desplazamos el scroll
  // horizontal para centrarlo. (Leer refs está bien dentro de un efecto.)
  const focusId = playheadId ?? selectedId
  useEffect(() => {
    const container = containerRef.current
    const p = byId.get(focusId)
    if (!container || !p) return
    const margin = 60
    const visibleLeft = container.scrollLeft + margin
    const visibleRight = container.scrollLeft + container.clientWidth - margin
    if (p.x < visibleLeft || p.x > visibleRight) {
      container.scrollTo({ left: p.x - container.clientWidth / 2, behavior: 'smooth' })
    }
  }, [focusId, byId])

  // Camino ya recorrido por la reproducción.
  const played = new Set<string>()
  if (playheadId !== null) {
    for (let n = tree.nodes.get(playheadId) ?? null; n !== null; n = n.parent) played.add(n.id)
  }

  // Nodos en el camino hacia el seleccionado: se resaltan.
  const onPath = new Set<string>()
  for (let n = tree.nodes.get(selectedId) ?? null; n !== null; n = n.parent) onPath.add(n.id)

  const width = Math.max(...placed.map((p) => p.x)) + PAD_X + LABEL_SPACE
  const height = Math.max(...placed.map((p) => p.y)) + PAD_Y + 20

  return (
    <div
      ref={containerRef}
      className="opening-map"
      role="tree"
      aria-label={`Esquema de la ${tree.data.name}`}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* 1) Las líneas que unen los nodos (debajo de todo). */}
        {placed.map((p) =>
          p.node.children.map((child) => {
            const c = byId.get(child.id)
            if (!c) return null
            const active = onPath.has(child.id)
            const classes = ['edge', active && 'active', played.has(child.id) && 'played']
            return (
              <path
                key={child.id}
                d={edgePath(p, c)}
                className={classes.filter(Boolean).join(' ')}
              />
            )
          }),
        )}

        {/* 2) Los nodos. */}
        {placed.map(({ node, x, y }) => {
          const isRoot = node.parent === null
          const isWhiteMove = node.ply % 2 === 1
          const named = node.name !== undefined
          const selected = node.id === selectedId
          const isLeaf = node.children.length === 0
          const classes = [
            'node',
            isRoot ? 'root' : isWhiteMove ? 'white-move' : 'black-move',
            named && 'named',
            onPath.has(node.id) && 'on-path',
            selected && 'selected',
            node.id === playheadId && 'playhead',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <g
              key={node.id || 'root'}
              className={classes}
              transform={`translate(${x} ${y})`}
              onClick={() => onSelect(node)}
              role="treeitem"
              aria-selected={selected}
              aria-label={isRoot ? 'Posición inicial' : moveLabel(node)}
            >
              {/* Zona de clic más grande que el punto. */}
              <rect className="hit" x={-COL / 2} y={-ROW / 2} width={COL} height={ROW} />
              <circle className="halo" r={10} />
              <circle className="dot" r={named || isRoot ? 9 : 6} />
              <text className="san" y={-16}>
                {isRoot ? 'Inicio' : moveLabel(node)}
              </text>
              {node.name && (
                <text className="name" y={26}>
                  {splitName(node.name).map((part, i) => (
                    <tspan key={part} x={0} dy={i === 0 ? 0 : 13}>
                      {part}
                    </tspan>
                  ))}
                </text>
              )}
              {isLeaf && (
                <text className="line-name" x={16} y={5}>
                  {nearestLineName(node)}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/** Nombre de la variante a la que pertenece una hoja (subiendo hasta su `lineName`). */
function nearestLineName(node: OpeningNode): string {
  for (let n: OpeningNode | null = node; n !== null; n = n.parent) {
    if (n.lineName !== undefined) return n.lineName
  }
  return ''
}
