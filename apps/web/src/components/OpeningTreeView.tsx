// Árbol de una apertura con todas las ramas desplegadas, en HORIZONTAL:
// - Las jugadas avanzan de izquierda a derecha (cada columna es una media jugada).
// - Carril central: la línea principal. Arriba y abajo, las demás líneas, cada una en
//   su carril. La forma es FIJA: elegir una posición solo resalta el camino hasta ella.
// - Elegir una jugada son DOS clics: el primero la amplía y centra la vista en ella
//   (acercando un poco); el segundo, sobre la misma, la elige (`onSelect`).
// - Se mueve libremente como un mapa: arrastrar para desplazarse, rueda del ratón (o
//   pellizco en pantallas táctiles) para el zoom, y botones para ajustar y centrar.
//
// Estructura: una «ventana» (viewport) que recorta, y dentro un lienzo con las
// miniaturas en coordenadas absolutas y un <svg> con los conectores. El zoom y el
// desplazamiento son una sola transformación CSS del lienzo:
//   translate(x, y) scale(k)
// Se guarda en un ref y se aplica directamente al estilo, sin pasar por React: así
// arrastrar o hacer zoom no vuelve a pintar las decenas de tableros del árbol.

import {
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { type FocusCell, layoutExpanded } from '../openings/focusTree'
import { moveLabel, type OpeningNode, type OpeningTree } from '../openings/tree'
import { Board } from './Board'
import './OpeningTreeView.css'

const THUMB = 80 // lado de cada miniatura (px, con zoom 1)
const GAP_X = 64 // hueco entre medias jugadas (ahí van los conectores)
const GAP_Y = 52 // hueco entre carriles (ahí van los nombres, bajo la miniatura)
const PAD = 32 // margen del árbol
const STEP_X = THUMB + GAP_X
const STEP_Y = THUMB + GAP_Y
const ARROW_W = 30 // alto de la punta de flecha de las ramas de color
const ARROW_H = 16 // largo de la punta
const MIN_ZOOM = 0.2
const MAX_ZOOM = 3.5
const BASE_ZOOM = 2 // zoom con el que se abre el árbol
const PREVIEW_ZOOM = 2.3 // zoom al que se acerca la vista al ampliar una jugada (si está más lejos)
const DRAG_THRESHOLD = 5 // px que hay que mover para que un clic pase a ser arrastre

/** Zoom y desplazamiento: el lienzo se ve en `translate(x, y) scale(k)`. */
type View = { x: number; y: number; k: number }

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * Conector de padre a hijo: sale por el centro derecho del padre, gira en `midX` y
 * entra por el centro izquierdo del hijo (con esquinas redondeadas).
 */
function connectorPath(x1: number, y1: number, x2: number, y2: number, midX = (x1 + x2) / 2) {
  if (y1 === y2) return `M ${x1} ${y1} H ${x2}`
  const r = Math.min(12, Math.abs(y2 - y1) / 2, (x2 - x1) / 2)
  const dir = y2 > y1 ? 1 : -1
  return [
    `M ${x1} ${y1}`,
    `H ${midX - r}`,
    `Q ${midX} ${y1} ${midX} ${y1 + dir * r}`,
    `V ${y2 - dir * r}`,
    `Q ${midX} ${y2} ${midX + r} ${y2}`,
    `H ${x2}`,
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
  /**
   * Color de la rama que llega a cada posición (el de su variante). Si se da, los
   * conectores son flechas de ese color y los nombres de las variantes también.
   */
  colorOf?: (node: OpeningNode) => string | undefined
}

export function OpeningTreeView({
  tree,
  selectedId,
  shownId,
  playheadId = null,
  onSelect,
  colorOf,
}: OpeningTreeViewProps) {
  const shownNodeId = shownId ?? selectedId
  // La disposición depende solo de la apertura, no de la posición elegida.
  // (layoutExpanded la calcula en vertical: `row` = media jugada, `col` = carril.)
  const cells = useMemo(() => layoutExpanded(tree.root), [tree])
  const byId = useMemo(() => new Map(cells.map((c) => [c.node.id, c])), [cells])
  // Carriles a cada lado del central (arriba = col negativa, abajo = positiva).
  const span = useMemo(
    () => ({
      above: Math.max(0, ...cells.map((c) => -c.col)),
      below: Math.max(0, ...cells.map((c) => c.col)),
    }),
    [cells],
  )
  /** Esquina de la miniatura de cada celda: x por la jugada, y por el carril. */
  const pos = (c: FocusCell) => ({
    x: PAD + c.row * STEP_X,
    y: PAD + (c.col + span.above) * STEP_Y,
  })
  const lastRow = Math.max(...cells.map((c) => c.row))
  const width = PAD * 2 + lastRow * STEP_X + THUMB
  const height = PAD * 2 + (span.above + span.below) * STEP_Y + THUMB + GAP_Y

  // Orden de pintado de los conectores: primero los que saltan más carriles.
  // En una bifurcación los tramos se solapan; así cada rama corta queda encima y se
  // ve dónde sale cada color, en vez de taparla la rama larga.
  const linkOrder = useMemo(() => {
    const colOf = (n: OpeningNode | null) => (n === null ? 0 : (byId.get(n.id)?.col ?? 0))
    const reach = (c: FocusCell) => Math.abs(c.col - colOf(c.node.parent))
    return [...cells].sort((a, b) => reach(b) - reach(a))
  }, [cells, byId])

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
  const flipped = tree.data.side === 'b'

  // ---------------------------------------------------------------------------
  // ZOOM Y DESPLAZAMIENTO
  // ---------------------------------------------------------------------------
  const viewportRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const zoomLabelRef = useRef<HTMLSpanElement>(null)
  const view = useRef<View>({ x: 0, y: 0, k: BASE_ZOOM })

  /** Aplica `view` al lienzo. Con `animate`, el cambio se desliza en lugar de saltar. */
  function apply(animate = false) {
    const canvas = canvasRef.current
    if (!canvas) return
    const { x, y, k } = view.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    canvas.style.transition =
      animate && !reduce ? 'transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none'
    canvas.style.transform = `translate(${x}px, ${y}px) scale(${k})`
    if (zoomLabelRef.current) zoomLabelRef.current.textContent = `${Math.round(k * 100)}%`
  }

  /**
   * Zoom por `factor` dejando quieto el punto (px, py) de la ventana: el punto del
   * lienzo que está bajo el ratón sigue bajo el ratón.
   */
  function zoomAt(px: number, py: number, factor: number, animate = false) {
    const v = view.current
    const k = clamp(v.k * factor, MIN_ZOOM, MAX_ZOOM)
    const ratio = k / v.k
    view.current = { k, x: px - (px - v.x) * ratio, y: py - (py - v.y) * ratio }
    apply(animate)
  }

  /** Zoom con los botones: alrededor del centro de la ventana. */
  function zoomCenter(factor: number) {
    const vp = viewportRef.current
    if (vp) zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, factor, true)
  }

  /** Centro de la miniatura de un nodo, en coordenadas del lienzo. */
  function nodeCenter(id: string) {
    const cell = byId.get(id)
    if (!cell) return null
    const p = pos(cell)
    return { x: p.x + THUMB / 2, y: p.y + THUMB / 2 }
  }

  /** Pone el nodo en el centro de la ventana (sin dejar hueco vacío a la izquierda). */
  //
  // Con `exact`, el nodo queda justo en el centro; si no, tampoco se deja hueco vacío a
  // la izquierda del árbol (útil al abrir, cuando lo elegido es el inicio). `k` cambia
  // el zoom a la vez.
  function centerOn(id: string, animate: boolean, k = view.current.k, exact = false) {
    const vp = viewportRef.current
    const c = nodeCenter(id)
    if (!vp || !c) return
    const x = vp.clientWidth / 2 - c.x * k
    view.current = {
      k,
      x: exact ? x : Math.min(x, 16),
      // Algo por encima del centro: abajo están los botones de zoom.
      y: vp.clientHeight * 0.42 - c.y * k,
    }
    apply(animate)
  }

  // Jugada ampliada con el primer clic (pendiente de confirmar con el segundo).
  const [previewId, setPreviewId] = useState<string | null>(null)

  function handleNodeClick(node: OpeningNode) {
    if (previewId === node.id) {
      onSelect(node) // segundo clic: se elige
      return
    }
    // Primer clic: se amplía, y la vista se centra en ella acercándose un poco (sin
    // alejarse si ya estaba más cerca).
    setPreviewId(node.id)
    const { k } = view.current
    centerOn(node.id, true, k >= PREVIEW_ZOOM ? k : Math.min(PREVIEW_ZOOM, k * 1.15), true)
  }

  /** Zoom y posición para ver el árbol entero. */
  function fitAll() {
    const vp = viewportRef.current
    if (!vp) return
    const k = clamp(Math.min(vp.clientWidth / width, vp.clientHeight / height, 1), MIN_ZOOM, 1)
    view.current = {
      k,
      x: (vp.clientWidth - width * k) / 2,
      y: (vp.clientHeight - height * k) / 2,
    }
    apply(true)
  }

  // Al abrir: zoom BASE_ZOOM y la posición elegida centrada.
  useLayoutEffect(() => {
    centerOn(selectedId, false)
    // Solo al montar: después, la vista es del usuario.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Si la posición que se ve (al reproducir, o al elegirla desde el panel) se sale de
  // la ventana, la vista se desliza hasta ella. Si ya se ve, no se toca nada.
  const firstShown = useRef(true)
  useEffect(() => {
    if (firstShown.current) {
      firstShown.current = false
      return
    }
    const vp = viewportRef.current
    const c = nodeCenter(shownNodeId)
    if (!vp || !c) return
    const { x, y, k } = view.current
    const sx = x + c.x * k
    const sy = y + c.y * k
    const margin = (THUMB / 2) * k + 24
    const visible =
      sx > margin && sx < vp.clientWidth - margin && sy > margin && sy < vp.clientHeight - margin
    if (!visible) centerOn(shownNodeId, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownNodeId])

  // Rueda del ratón = zoom (pellizco en el trackpad: llega como rueda con Ctrl).
  // Se registra a mano porque React registra `onWheel` como «pasivo» y entonces no se
  // puede evitar (`preventDefault`) que la página haga su propio scroll o zoom.
  useEffect(() => {
    const vp = viewportRef.current
    if (!vp) return
    function onWheel(e: WheelEvent) {
      e.preventDefault()
      const r = vp!.getBoundingClientRect()
      const lines = e.deltaMode === 1 ? 33 : 1 // algunos ratones cuentan en líneas
      const speed = e.ctrlKey ? 0.01 : 0.0015
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * lines * speed))
    }
    vp.addEventListener('wheel', onWheel, { passive: false })
    return () => vp.removeEventListener('wheel', onWheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Arrastre (un dedo o el ratón) y pellizco (dos dedos). Se apuntan los punteros que
  // están pulsados; un clic no se convierte en arrastre hasta moverse DRAG_THRESHOLD px,
  // para que pulsar una miniatura siga eligiéndola.
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef({ startX: 0, startY: 0, dragging: false, pinch: 0 })

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if ((e.target as Element).closest('.tree-tools')) {
      gesture.current.dragging = false // los botones de zoom no arrastran
      return
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 1) {
      gesture.current = { startX: e.clientX, startY: e.clientY, dragging: false, pinch: 0 }
    }
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const p = pointers.current
    const last = p.get(e.pointerId)
    if (!last) return
    p.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = gesture.current

    if (p.size === 2) {
      // Pellizco: zoom según cuánto cambia la distancia entre los dedos, alrededor de
      // su punto medio, y desplazamiento según se mueve ese punto medio.
      const [a, b] = [...p.values()] as [{ x: number; y: number }, { x: number; y: number }]
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      const r = e.currentTarget.getBoundingClientRect()
      const mid = { x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top }
      if (g.pinch > 0) zoomAt(mid.x, mid.y, dist / g.pinch)
      g.pinch = dist
      g.dragging = true
      view.current.x += (e.clientX - last.x) / 2
      view.current.y += (e.clientY - last.y) / 2
      apply()
      return
    }

    if (!g.dragging) {
      if (Math.hypot(e.clientX - g.startX, e.clientY - g.startY) < DRAG_THRESHOLD) return
      g.dragging = true
      e.currentTarget.setPointerCapture(e.pointerId) // seguir aunque salga de la ventana
      e.currentTarget.classList.add('panning')
    }
    view.current.x += e.clientX - last.x
    view.current.y += e.clientY - last.y
    apply()
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(e.pointerId)
    gesture.current.pinch = 0
    if (pointers.current.size === 0) e.currentTarget.classList.remove('panning')
  }

  // Si se ha arrastrado, el clic del final no debe elegir la miniatura de debajo.
  // Un clic en el fondo (sin arrastrar) quita la ampliación.
  function handleClickCapture(e: MouseEvent<HTMLDivElement>) {
    if (!gesture.current.dragging) {
      const target = e.target as Element
      if (!target.closest('.tree-node, .tree-tools')) setPreviewId(null)
      return
    }
    e.stopPropagation()
    e.preventDefault()
    gesture.current.dragging = false
  }

  return (
    <div
      ref={viewportRef}
      className="tree-viewport"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClickCapture={handleClickCapture}
    >
      <div ref={canvasRef} className="tree-canvas" style={{ width, height }}>
        {/* 1) Conectores, por debajo de las miniaturas. */}
        <svg className="tree-links" width={width} height={height} aria-hidden="true">
          {linkOrder.map((c) => {
            const parentCell = c.node.parent && byId.get(c.node.parent.id)
            if (!parentCell) return null
            const from = pos(parentCell)
            const to = pos(c)
            const color = colorOf?.(c.node)
            const className = [
              'link',
              color !== undefined && 'colored',
              onPath.has(c.node.id) && 'on-path',
              played.has(c.node.id) && 'played',
            ]
              .filter(Boolean)
              .join(' ')
            const x1 = from.x + THUMB
            const y1 = from.y + THUMB / 2
            const y2 = to.y + THUMB / 2
            if (color === undefined) {
              return (
                <path key={c.node.id} d={connectorPath(x1, y1, to.x, y2)} className={className} />
              )
            }
            // Rama de color: acaba en punta de flecha justo antes de la miniatura.
            // (El trazo termina antes y gira más cerca del padre, para dejar sitio a la punta.)
            const tipX = to.x - 2
            const baseX = tipX - ARROW_H
            return (
              <g key={c.node.id} className={className}>
                <path d={connectorPath(x1, y1, baseX + 1, y2, x1 + 22)} style={{ stroke: color }} />
                <polygon
                  points={`${baseX},${y2 - ARROW_W / 2} ${baseX},${y2 + ARROW_W / 2} ${tipX},${y2}`}
                  style={{ fill: color, stroke: 'none' }}
                />
              </g>
            )
          })}
        </svg>

        {/* 2) Miniaturas. */}
        {cells.map((c) => {
          const { node } = c
          const p = pos(c)
          const label = node.parent === null ? 'Inicio' : moveLabel(node)
          const classes = [
            'tree-node',
            node.id === selectedId && 'selected',
            onPath.has(node.id) && 'on-path',
            node.id === playheadId && 'playhead',
            node.id === previewId && 'preview',
          ]
          return (
            <button
              key={node.id || 'root'}
              type="button"
              className={classes.filter(Boolean).join(' ')}
              style={{ left: p.x, top: p.y, width: THUMB, height: THUMB }}
              onClick={() => handleNodeClick(node)}
              aria-label={`${label}${node.name ? ` (${node.name})` : ''}${node.id === previewId ? ', pulsa otra vez para elegirla' : ''}`}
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
              {node.id === previewId && (
                <span className="preview-hint" aria-hidden="true">
                  Pulsa otra vez
                </span>
              )}
            </button>
          )
        })}

        {/* 3) Nombres de variantes y posiciones, bajo la miniatura. */}
        {cells.map((c) => {
          const { node } = c
          const { name, lineName } = node
          if (name === undefined && lineName === undefined) return null
          const p = pos(c)
          return (
            <div
              key={`name-${node.id}`}
              className="tree-name"
              style={{ left: p.x - 2, top: p.y + THUMB + 6, width: THUMB + 4 }}
            >
              {lineName && (
                <span className="line-name" style={{ color: colorOf?.(node) }}>
                  {lineName}
                </span>
              )}
              {name && name !== lineName && <span className="pos-name">{name}</span>}
            </div>
          )
        })}
      </div>

      {/* Controles de la vista, flotando en una esquina. */}
      <div className="tree-tools" role="group" aria-label="Zoom del árbol">
        <button
          type="button"
          className="btn"
          onClick={() => zoomCenter(1 / 1.25)}
          aria-label="Alejar"
        >
          −
        </button>
        <span ref={zoomLabelRef} className="tree-zoom" aria-live="polite">
          100%
        </span>
        <button type="button" className="btn" onClick={() => zoomCenter(1.25)} aria-label="Acercar">
          +
        </button>
        <button type="button" className="btn" onClick={fitAll} title="Ver el árbol entero">
          Ajustar
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => centerOn(shownNodeId, true)}
          title="Centrar la posición elegida"
        >
          Centrar
        </button>
      </div>
    </div>
  )
}
