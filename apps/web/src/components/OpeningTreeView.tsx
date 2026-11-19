// Árbol de una apertura con el camino elegido desplegado.
// - Tronco (columna central): todas las jugadas del camino elegido, con su miniatura.
// - A los lados: las otras opciones de cada bifurcación, plegadas en una tarjeta.
//   Al pulsar una, pasa a ser el camino desplegado y la anterior se pliega.
// - La posición elegida se amplía dentro del tronco y su información (`detail`)
//   ocupa el hueco de su derecha. Su fila crece y las de debajo bajan.
//
// Estructura: un contenedor con scroll; dentro, un lienzo con `position: relative`
// donde cada miniatura se coloca con coordenadas absolutas, y un <svg> debajo
// que dibuja los conectores.

import {
  type PointerEvent,
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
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
const BIG = 280 // lado del tablero ampliado de la posición elegida
const DETAIL_GAP = 28 // separación entre el tablero ampliado y su información
const DETAIL_W = 440 // ancho de la información
const LENS_Y = 200 // altura (px desde arriba del panel) a la que se ve siempre la posición ampliada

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
  /** Nodo que se ve en el tablero ampliado (durante la reproducción, el de cada paso). */
  shownId?: string
  /** Nodo mostrado durante la reproducción automática (o `null`). */
  playheadId?: string | null
  onSelect: (node: OpeningNode) => void
  /** Información de la posición elegida, que se coloca a la derecha del tablero ampliado. */
  detail: ReactNode
}

export function OpeningTreeView({
  tree,
  selectedId,
  shownId,
  playheadId = null,
  onSelect,
  detail,
}: OpeningTreeViewProps) {
  const selected = tree.nodes.get(selectedId) ?? tree.root
  const shown = (shownId !== undefined && tree.nodes.get(shownId)) || selected
  // La posición ampliada: la elegida o, durante la reproducción, la de cada paso
  // (siempre está en el tronco, porque es una jugada del camino hasta la elegida).
  const big = shown
  // Las opciones plegadas de la fila ampliada (alternativas a esa jugada) no se dibujan:
  // dejan libre el hueco de la derecha y ya aparecen dentro del detalle.
  const cells = useMemo(
    () => layoutFocused(selected).filter((c) => !(c.folded && c.row === big.ply)),
    [selected, big],
  )
  const byId = useMemo(() => new Map(cells.map((c) => [c.node.id, c])), [cells])
  // Columnas a cada lado: fijas para toda la apertura, así el tronco no se mueve.
  const span = useMemo(() => sideSpan(tree.root), [tree])
  // A cada lado se deja sitio para los nombres solo si ese lado tiene columnas.
  const marginLeft = PAD + (span.left > 0 ? GAP_X : 0)
  const colLeft = (col: number) => marginLeft + (col + span.left) * COL
  const trunkCenter = colLeft(0) + THUMB / 2

  // Alto de la información (se mide en el navegador): la fila elegida crece si hace falta.
  const detailRef = useRef<HTMLDivElement>(null)
  const [detailHeight, setDetailHeight] = useState(BIG)
  useLayoutEffect(() => {
    const el = detailRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setDetailHeight(el.offsetHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const selectedRow = big.ply
  const selectedHeight = Math.max(BIG, detailHeight)
  const rowTop = (row: number) => PAD + row * ROW + (row > selectedRow ? selectedHeight - THUMB : 0)

  /** Rectángulo de cada miniatura (la elegida es más grande y va centrada en el tronco). */
  const rect = (c: FocusCell) =>
    !c.folded && c.node === big
      ? { x: trunkCenter - BIG / 2, y: rowTop(c.row), size: BIG }
      : { x: colLeft(c.col), y: rowTop(c.row), size: THUMB }

  const scrollRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  // Arrastre para desplazar el árbol (en un ref: no hace falta repintar al arrastrar).
  const pan = useRef<{ pointerId: number; x: number; y: number } | null>(null)

  const flipped = tree.data.side === 'b'
  const detailLeft = trunkCenter + BIG / 2 + DETAIL_GAP
  const width = Math.max(
    marginLeft + (span.left + span.right) * COL + THUMB + GAP_X + PAD,
    detailLeft + DETAIL_W + PAD,
  )
  const lastRow = Math.max(...cells.map((c) => c.row))
  const height = rowTop(lastRow) + (lastRow === selectedRow ? selectedHeight : THUMB) + PAD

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
  geometry.set('detail', { x: detailLeft, y: rowTop(selectedRow), w: DETAIL_W, h: detailHeight })
  const bigTop = rowTop(selectedRow)

  // LENTE FIJA + TRANSICIONES.
  // 1) Lente: al cambiar la posición ampliada, el scroll se ajusta al instante para que
  //    quede siempre a la misma altura de la pantalla (no la buscas: viene a ti).
  // 2) Transiciones (técnica FLIP): cada elemento sabe dónde se veía antes en pantalla y
  //    dónde está ahora; se le pone una transformación que lo devuelve a su sitio anterior
  //    y se anima hasta quitarla. Así todo se desliza en lugar de saltar.
  // Se ejecuta tras cada render (sin lista de dependencias) y compara con el anterior.
  const previous = useRef<{ geometry: Map<string, Box>; bigId: string } | null>(null)
  useLayoutEffect(() => {
    const box = scrollRef.current
    const canvas = canvasRef.current
    if (!box || !canvas) return
    const before = previous.current
    previous.current = { geometry, bigId: big.id }
    const lensY = Math.min(LENS_Y, box.clientHeight * 0.25)
    const lensTop = canvas.offsetTop + bigTop - lensY

    if (before === null) {
      // Primera vez: tronco centrado en horizontal y posición elegida en la lente.
      box.scrollLeft = canvas.offsetLeft + trunkCenter - box.clientWidth / 2
      box.scrollTop = lensTop
      return
    }

    const oldScroll = { x: box.scrollLeft, y: box.scrollTop }
    if (before.bigId !== big.id) box.scrollTop = lensTop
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
      // Solo las miniaturas cambian de tamaño; los textos solo se desplazan.
      const scale = key.startsWith('n:') ? o.w / n.w : 1
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && scale === 1) continue
      moved = true
      el.animate(
        [
          { transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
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
    if ((e.target as Element).closest('.tree-node, .tree-detail')) return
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
              // Desde la fila ampliada, el giro va por debajo de toda la fila (no tras el detalle).
              const fromRowBottom =
                parentCell.node === big ? rowTop(selectedRow) + selectedHeight : from.y + from.size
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
                    (fromRowBottom + to.y) / 2,
                  )}
                  className={classes.filter(Boolean).join(' ')}
                />
              )
            })}
          </svg>

          {/* 2) Miniaturas (las plegadas, con aspecto de "montón"). La elegida, ampliada. */}
          {cells.map((c) => {
            const { node } = c
            const r = rect(c)
            if (node === big && !c.folded) {
              const label = shown.parent === null ? 'Inicio' : moveLabel(shown)
              return (
                <div
                  key={node.id || 'root'}
                  data-geo={`n:${node.id}`}
                  className="tree-node big selected"
                  style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
                >
                  <Board
                    position={shown.position}
                    flipped={flipped}
                    lastMove={shown.move}
                    className="mini thumb"
                  />
                  <span className="move-badge">{label}</span>
                </div>
              )
            }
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
            if (node === big && !c.folded) return null // su información va en el detalle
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

          {/* 4) Información de la posición elegida, en el hueco a su derecha. */}
          <div
            ref={detailRef}
            data-geo="detail"
            className="tree-detail"
            style={{ left: detailLeft, top: rowTop(selectedRow), width: DETAIL_W }}
          >
            {detail}
          </div>
        </div>
      </div>
    </div>
  )
}
