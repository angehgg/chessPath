// Árbol de una apertura con todas las ramas desplegadas.
// - Tronco (columna central): la línea principal de la apertura.
// - A los lados: las demás líneas, cada una en su columna y jugada a jugada.
// - La forma del árbol es FIJA: elegir una posición solo resalta el camino hasta ella,
//   así cada variante está siempre en el mismo sitio y es fácil recordarla.
// - El tablero grande y la información de la posición van aparte (panel lateral de la
//   página); aquí la elegida solo se resalta y se mantiene a la altura de la "lente".
//
// Estructura: un contenedor con scroll; dentro, un lienzo con `position: relative`
// donde cada miniatura se coloca con coordenadas absolutas, y un <svg> debajo
// que dibuja los conectores.

import { type PointerEvent, useLayoutEffect, useMemo, useRef } from 'react'
import {
  countVariants,
  type FocusCell,
  layoutExpanded,
  movesToEnd,
  variantNames,
} from '../openings/focusTree'
import { moveLabel, type OpeningNode, type OpeningTree } from '../openings/tree'
import { Board } from './Board'
import './OpeningTreeView.css'

const THUMB = 80 // lado de cada miniatura (px)
const GAP_X = 92 // hueco entre columnas (ahí van los nombres)
const GAP_Y = 38 // hueco entre filas (ahí van los conectores)
const PAD = 8 // margen del árbol con los bordes del panel
const COL = THUMB + GAP_X
const ROW = THUMB + GAP_Y
const LENS_Y = 200 // altura (px desde arriba del panel) a la que se ve siempre la posición enfocada

type Box = { x: number; y: number; w: number; h: number }

/**
 * Conector de padre a hijo: baja desde el centro inferior del padre, gira en mitad
 * del hueco y entra por el centro superior del hijo (con esquinas redondeadas).
 */
function connectorPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  midY = (y1 + y2) / 2, // altura del tramo horizontal
): string {
  if (x1 === x2) return `M ${x1} ${y1} V ${y2}`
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
  /** Nodo que se ve en el tablero (durante la reproducción, el de cada paso). */
  shownId?: string
  /** Nodo mostrado durante la reproducción automática (o `null`). */
  playheadId?: string | null
  onSelect: (node: OpeningNode) => void
}

export function OpeningTreeView({
  tree,
  selectedId,
  shownId,
  playheadId = null,
  onSelect,
}: OpeningTreeViewProps) {
  const selected = tree.nodes.get(selectedId) ?? tree.root
  const shown = (shownId !== undefined && tree.nodes.get(shownId)) || selected
  // La posición enfocada (la que se mantiene en la lente): la elegida o, durante la
  // reproducción, la de cada paso (siempre está en el tronco).
  const focus = shown
  // La disposición depende solo de la apertura, no de la posición elegida.
  const cells = useMemo(() => layoutExpanded(tree.root), [tree])
  const byId = useMemo(() => new Map(cells.map((c) => [c.node.id, c])), [cells])
  // Columnas a cada lado del tronco.
  const span = useMemo(
    () => ({
      left: Math.max(0, ...cells.map((c) => -c.col)),
      right: Math.max(0, ...cells.map((c) => c.col)),
    }),
    [cells],
  )
  // A cada lado se deja sitio para los nombres solo si ese lado tiene columnas.
  const marginLeft = PAD + (span.left > 0 ? GAP_X : 0)
  const colLeft = (col: number) => marginLeft + (col + span.left) * COL
  const trunkCenter = colLeft(0) + THUMB / 2
  const rowTop = (row: number) => PAD + row * ROW

  /** Rectángulo de cada miniatura. */
  const rect = (c: FocusCell) => ({ x: colLeft(c.col), y: rowTop(c.row), size: THUMB })

  const scrollRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  // Arrastre para desplazar el árbol (en un ref: no hace falta repintar al arrastrar).
  const pan = useRef<{ pointerId: number; x: number; y: number } | null>(null)

  const flipped = tree.data.side === 'b'
  const width = marginLeft + (span.left + span.right) * COL + THUMB + GAP_X + PAD
  const lastRow = Math.max(...cells.map((c) => c.row))
  const height = rowTop(lastRow) + THUMB + PAD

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

  /** Caja de los textos de cada miniatura (a su derecha, o a su izquierda en el lado izquierdo). */
  const labelBox = (c: FocusCell) => {
    const x = colLeft(c.col)
    return {
      x: c.col < 0 ? x - GAP_X + 6 : x + THUMB + 10,
      y: rowTop(c.row),
      w: GAP_X - 16,
      h: THUMB,
    }
  }

  // Dónde está cada elemento en el lienzo, para animar los cambios (ver efecto de abajo).
  const geometry = new Map<string, Box>()
  for (const c of cells) {
    const r = rect(c)
    geometry.set(`n:${c.node.id}`, { x: r.x, y: r.y, w: r.size, h: r.size })
    geometry.set(`l:${c.node.id}`, labelBox(c))
  }
  const focusCell = byId.get(focus.id)
  const focusTop = rowTop(focus.ply)
  const focusCenterX = focusCell ? colLeft(focusCell.col) + THUMB / 2 : trunkCenter

  // LENTE FIJA + TRANSICIONES.
  // 1) Lente: al cambiar la posición enfocada, el scroll se ajusta al instante para que
  //    quede siempre a la misma altura de la pantalla (no la buscas: viene a ti). En
  //    horizontal solo se mueve si la posición se sale de la vista, y entonces se centra.
  // 2) Transiciones (técnica FLIP): cada elemento sabe dónde se veía antes en pantalla y
  //    dónde está ahora; se le pone una transformación que lo devuelve a su sitio anterior
  //    y se anima hasta quitarla. Así todo se desliza en lugar de saltar.
  // Se ejecuta tras cada render (sin lista de dependencias) y compara con el anterior.
  const previous = useRef<{ geometry: Map<string, Box>; focusId: string } | null>(null)
  useLayoutEffect(() => {
    const box = scrollRef.current
    const canvas = canvasRef.current
    if (!box || !canvas) return
    const before = previous.current
    previous.current = { geometry, focusId: focus.id }
    const lensY = Math.min(LENS_Y, box.clientHeight * 0.25)
    const lensTop = canvas.offsetTop + focusTop - lensY

    if (before === null) {
      // Primera vez: tronco centrado en horizontal y posición elegida en la lente.
      box.scrollLeft = canvas.offsetLeft + trunkCenter - box.clientWidth / 2
      box.scrollTop = lensTop
      return
    }

    const oldScroll = { x: box.scrollLeft, y: box.scrollTop }
    if (before.focusId !== focus.id) {
      box.scrollTop = lensTop
      const x = canvas.offsetLeft + focusCenterX - box.scrollLeft // centro en pantalla
      const margin = THUMB / 2 + GAP_X
      if (x < margin || x > box.clientWidth - margin) {
        box.scrollLeft = canvas.offsetLeft + focusCenterX - box.clientWidth / 2
      }
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const options = { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
    // Desplazamiento en pantalla de un elemento entre antes y ahora.
    const delta = (o: Box, n: Box) => ({
      dx: o.x - oldScroll.x - (n.x - box.scrollLeft),
      dy: o.y - oldScroll.y - (n.y - box.scrollTop),
    })
    let moved = false
    for (const el of canvas.querySelectorAll<HTMLElement>('[data-geo]')) {
      const key = el.dataset.geo ?? ''
      const o = before.geometry.get(key)
      const n = geometry.get(key)
      if (!n) continue
      if (!o) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], options) // aparece: fundido
        continue
      }
      const { dx, dy } = delta(o, n)
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue
      moved = true
      el.animate(
        [
          { transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px)` },
          { transformOrigin: '0 0', transform: 'none' },
        ],
        options,
      )
    }
    // Los conectores no se pueden deformar uno a uno: se desplazan con el tronco y se funden.
    const rootOld = before.geometry.get('n:')
    const rootNew = geometry.get('n:')
    const links = canvas.querySelector('.tree-links')
    if (moved && links && rootOld && rootNew) {
      const { dx, dy } = delta(rootOld, rootNew)
      links.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)`, opacity: 0.4 },
          { transform: 'none', opacity: 1 },
        ],
        options,
      )
    }
  })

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
              const parentCell = c.node.parent && byId.get(c.node.parent.id)
              if (!parentCell) return null
              const from = rect(parentCell)
              const to = rect(c)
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
                    from.x + from.size / 2,
                    from.y + from.size,
                    to.x + to.size / 2,
                    to.y,
                  )}
                  className={classes.filter(Boolean).join(' ')}
                />
              )
            })}
          </svg>

          {/* 2) Miniaturas (las plegadas, con aspecto de "montón"). */}
          {cells.map((c) => {
            const { node } = c
            const r = rect(c)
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
                data-geo={`n:${node.id}`}
                type="button"
                className={classes.filter(Boolean).join(' ')}
                style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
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
            const b = labelBox(c)
            const style = { left: b.x, top: b.y, width: b.w, height: b.h }
            if (c.folded) {
              const variants = countVariants(node)
              const names = variantNames(node)
              const title = node.name ?? (names.length === 1 ? names[0] : undefined)
              return (
                <div
                  key={`name-${node.id}`}
                  data-geo={`l:${node.id}`}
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
              <div
                key={`name-${node.id}`}
                data-geo={`l:${node.id}`}
                className="tree-name"
                style={style}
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
