// T5.1 — Tablero estático: dibuja una `Position` del motor.
//
// React en 30 segundos:
// - Un componente es una función que recibe "props" (sus parámetros) y devuelve JSX,
//   que parece HTML pero es JavaScript: `{expresión}` mete un valor dentro.
// - Para pintar listas se usa `.map(...)`, y cada elemento necesita una `key` única.
// - `className` es el `class` de HTML (en JS `class` es palabra reservada).

import {
  fileOf,
  makeSquare,
  type Move,
  pieceAt,
  type Piece,
  type Position,
  rankOf,
  type Square,
} from '@chesspath/engine'
import { type CSSProperties, type PointerEvent, useRef, useState } from 'react'
import './Board.css'
import { arrowPoints } from './arrowShape'
import { pieceMoves } from './boardAnimation'
import {
  colorFromModifiers,
  DRAW_COLORS,
  type DrawColor,
  type Drawing,
  EMPTY_DRAWING,
  isEmpty,
  toggleShape,
} from './drawing'
import { pieceImage } from './pieceImages'

const PIECE_NAMES: Record<Piece['type'], string> = {
  k: 'rey',
  q: 'dama',
  r: 'torre',
  b: 'alfil',
  n: 'caballo',
  p: 'peón',
}

const FILE_LETTERS = 'abcdefgh'
const UP = [0, 1, 2, 3, 4, 5, 6, 7]
const DOWN = [7, 6, 5, 4, 3, 2, 1, 0]

type BoardProps = {
  position: Position
  /** true = negras abajo. */
  flipped?: boolean
  /** Casilla seleccionada (resaltada). */
  selected?: Square | null
  /** Casillas a las que puede ir la pieza seleccionada. */
  targets?: ReadonlySet<Square>
  /** Última jugada (se resaltan origen y destino). */
  lastMove?: Move | null
  /** Casilla del rey en jaque. */
  checkSquare?: Square | null
  /** Se pulsa una casilla. Devuelve true si la pieza se puede arrastrar. */
  onPress?: (sq: Square) => boolean
  /** Se suelta: `to` = casilla de destino (la misma si fue un clic, `null` si fuera del tablero). */
  onRelease?: (from: Square, to: Square | null) => void
  /** Clase CSS extra (p. ej. 'mini' para un tablero pequeño de solo lectura). */
  className?: string
  /** Flechas que se dibujan encima (p. ej. las pistas de la apertura). */
  arrows?: readonly Arrow[]
  /** Casilla marcada en rojo (p. ej. el destino de una jugada incorrecta). */
  wrongSquare?: Square | null
  /** Marcador de la categoría de una jugada (al revisar una partida analizada). */
  marker?: MoveMarker | null
}

/** Casilla teñida de un color con un distintivo (símbolo) en la esquina. */
export type MoveMarker = { square: Square; symbol: string; color: string; label: string }

/**
 * Una flecha de una casilla a otra. `color` es opcional (por defecto, verde).
 * Si hay varias flechas con el mismo origen y destino, se unen en una sola blanca.
 */
export type Arrow = { from: Square; to: Square; color?: string }

/** Estado del arrastre en curso. x/y son coordenadas de la ventana (clientX/clientY). */
type Drag = {
  from: Square
  pointerId: number
  startX: number
  startY: number
  x: number
  y: number
  /** true cuando el puntero se ha movido lo bastante para considerarlo arrastre y no clic. */
  moved: boolean
  /** Casilla bajo el puntero ahora mismo (o `null` fuera del tablero). */
  over: Square | null
  /** Lado de una casilla en píxeles, medido al empezar. */
  squareSize: number
}

/** Dibujo a mano en curso (clic derecho pulsado): de dónde sale, por dónde va y su color. */
type Sketch = { from: Square; over: Square | null; color: DrawColor; pointerId: number }

/** Píxeles que hay que mover el puntero para que deje de ser un clic. */
const DRAG_THRESHOLD = 4

const NO_TARGETS: ReadonlySet<Square> = new Set()
const NO_ARROWS: readonly Arrow[] = []

export function Board({
  position,
  flipped = false,
  selected = null,
  targets = NO_TARGETS,
  lastMove = null,
  checkSquare = null,
  onPress,
  onRelease,
  className,
  arrows = NO_ARROWS,
  wrongSquare = null,
  marker = null,
}: BoardProps) {
  // `useRef` guarda una referencia al <div> del tablero (para medir su tamaño).
  // `useState` guarda datos del componente; al cambiarlos, React lo vuelve a pintar.
  const boardRef = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  // Flechas y círculos dibujados a mano con el clic derecho (ver drawing.ts).
  const [drawing, setDrawing] = useState<Drawing>(EMPTY_DRAWING)
  const [sketch, setSketch] = useState<Sketch | null>(null)

  // Animación: al cambiar la posición, las piezas que se han movido se deslizan desde
  // su casilla anterior. Guardamos la posición del render anterior en el estado y, si
  // es distinta, calculamos qué animar (patrón de React «guardar info de renders previos»).
  const [prevPosition, setPrevPosition] = useState(position)
  const [anim, setAnim] = useState<{ id: number; moves: Map<Square, Square> }>({
    id: 0,
    moves: new Map(),
  })
  // Jugada recién soltada con arrastre: la pieza ya está en su sitio, no se anima.
  const [dropped, setDropped] = useState<{ from: Square; to: Square } | null>(null)
  if (prevPosition !== position) {
    const moves = pieceMoves(prevPosition, position)
    if (dropped !== null && moves.get(dropped.to) === dropped.from) moves.delete(dropped.to)
    setPrevPosition(position)
    setAnim({ id: anim.id + 1, moves })
    setDropped(null)
    setDrawing(EMPTY_DRAWING) // otra posición: lo dibujado ya no vale
  }

  /** Casilla bajo un punto de la pantalla, o `null` si está fuera del tablero. */
  function squareAt(clientX: number, clientY: number): Square | null {
    const rect = boardRef.current?.getBoundingClientRect()
    if (!rect) return null
    const col = Math.floor(((clientX - rect.left) / rect.width) * 8)
    const row = Math.floor(((clientY - rect.top) / rect.height) * 8)
    if (col < 0 || col > 7 || row < 0 || row > 7) return null
    return flipped ? makeSquare(7 - col, row) : makeSquare(col, 7 - row)
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    // Clic derecho: empieza a dibujar una flecha (o un círculo, si se suelta en la misma
    // casilla). Funciona en cualquier tablero, aunque no se pueda mover.
    if (e.button === 2) {
      const sq = squareAt(e.clientX, e.clientY)
      if (sq === null || drag !== null) return
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      setSketch({ from: sq, over: sq, color: colorFromModifiers(e), pointerId: e.pointerId })
      return
    }
    if (e.button !== 0 || drag !== null) return // solo botón principal, un arrastre a la vez
    const sq = squareAt(e.clientX, e.clientY)
    if (sq === null) return
    // Clic izquierdo: borra lo dibujado (como en lichess).
    if (!isEmpty(drawing)) setDrawing(EMPTY_DRAWING)
    e.preventDefault() // evita seleccionar texto o hacer scroll mientras se arrastra
    if (onPress?.(sq)) {
      // "Captura" el puntero: seguiremos recibiendo sus eventos aunque salga del tablero.
      e.currentTarget.setPointerCapture(e.pointerId)
      setDrag({
        from: sq,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        x: e.clientX,
        y: e.clientY,
        moved: false,
        over: sq,
        squareSize: e.currentTarget.getBoundingClientRect().width / 8,
      })
    }
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (sketch !== null && e.pointerId === sketch.pointerId) {
      const over = squareAt(e.clientX, e.clientY)
      if (over !== sketch.over) setSketch({ ...sketch, over })
      return
    }
    if (drag === null || e.pointerId !== drag.pointerId) return
    const moved =
      drag.moved || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > DRAG_THRESHOLD
    setDrag({ ...drag, x: e.clientX, y: e.clientY, moved, over: squareAt(e.clientX, e.clientY) })
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (sketch !== null && e.pointerId === sketch.pointerId) {
      // Soltar fuera del tablero no dibuja nada.
      if (sketch.over !== null)
        setDrawing(toggleShape(drawing, sketch.from, sketch.over, sketch.color))
      setSketch(null)
      return
    }
    if (drag === null || e.pointerId !== drag.pointerId) return
    // Si apenas se movió, es un clic: se "suelta" en la misma casilla.
    const to = drag.moved ? squareAt(e.clientX, e.clientY) : drag.from
    if (drag.moved && to !== null) setDropped({ from: drag.from, to })
    onRelease?.(drag.from, to)
    setDrag(null)
  }

  const draggedPiece = drag?.moved ? pieceAt(position, drag.from) : null
  const squareSize = drag?.squareSize ?? 0

  // En pantalla se pinta de arriba abajo y de izquierda a derecha.
  const ranks = flipped ? UP : DOWN
  const files = flipped ? DOWN : UP
  const bottomRank = ranks[7]
  const leftFile = files[0]

  return (
    <div
      ref={boardRef}
      className={['board', className, drag?.moved && 'dragging'].filter(Boolean).join(' ')}
      aria-label="Tablero de ajedrez"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        setDrag(null)
        setSketch(null)
      }}
      // Sin el menú del navegador: el clic derecho es para dibujar.
      onContextMenu={(e) => e.preventDefault()}
    >
      {ranks.map((rank) =>
        files.map((file) => {
          const sq = makeSquare(file, rank)
          const piece = pieceAt(position, sq)
          const isLight = (file + rank) % 2 === 1 // a1 (0+0) es oscura
          const name = `${FILE_LETTERS[file]}${rank + 1}`
          // Si la pieza de esta casilla viene de otra, de dónde (para deslizarla).
          const animFrom = anim.moves.get(sq)
          const classes = [
            'square',
            isLight ? 'light' : 'dark',
            sq === selected && 'selected',
            lastMove !== null && (sq === lastMove.from || sq === lastMove.to) && 'last-move',
            sq === checkSquare && 'in-check',
            sq === wrongSquare && 'wrong',
            sq === marker?.square && 'marked',
            targets.has(sq) && (piece ? 'target-capture' : 'target'),
            drag?.moved && sq === drag.from && 'drag-origin',
            drag?.moved && sq === drag.over && 'drag-over',
            animFrom !== undefined && 'animating',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <div
              key={sq}
              className={classes}
              data-square={name}
              // El color del marcador va en una variable CSS (la usa Board.css).
              style={
                sq === marker?.square ? ({ '--marker': marker.color } as CSSProperties) : undefined
              }
            >
              {file === leftFile && <span className="coord coord-rank">{rank + 1}</span>}
              {rank === bottomRank && (
                <span className="coord coord-file">{FILE_LETTERS[file]}</span>
              )}
              {piece && (
                <img
                  // Una `key` nueva hace que React cree la imagen otra vez y la animación
                  // CSS vuelva a empezar.
                  key={animFrom === undefined ? 'piece' : `anim-${anim.id}`}
                  className={animFrom === undefined ? 'piece' : 'piece sliding'}
                  style={animFrom === undefined ? undefined : slideFrom(animFrom, sq, flipped)}
                  src={pieceImage(piece)}
                  alt={`${PIECE_NAMES[piece.type]} ${piece.color === 'w' ? 'blanco' : 'negro'} en ${name}`}
                  draggable={false}
                />
              )}
              {sq === marker?.square && (
                <span className="move-marker" title={marker.label} aria-label={marker.label}>
                  {marker.symbol}
                </span>
              )}
            </div>
          )
        }),
      )}
      {arrows.length > 0 && <ArrowLayer arrows={arrows} flipped={flipped} />}
      {(!isEmpty(drawing) || sketch !== null) && (
        <DrawingLayer drawing={drawing} sketch={sketch} flipped={flipped} />
      )}
      {draggedPiece && drag && (
        // La pieza que sigue al puntero. `position: fixed` usa coordenadas de la ventana.
        <img
          className="drag-piece"
          src={pieceImage(draggedPiece)}
          alt=""
          draggable={false}
          style={{
            width: squareSize,
            height: squareSize,
            left: drag.x - squareSize / 2,
            top: drag.y - squareSize / 2,
          }}
        />
      )}
    </div>
  )
}

/** Color de la flecha que une varias (cuando coinciden origen y destino). */
const MERGED_COLOR = '#ffffff'

/**
 * Capa SVG con las flechas, encima de las casillas. El `viewBox` mide 8×8: una
 * unidad = una casilla, así las cuentas son sencillas y escala con el tablero.
 */
function ArrowLayer({ arrows, flipped }: { arrows: readonly Arrow[]; flipped: boolean }) {
  const center = (sq: Square) => squareCenter(sq, flipped)

  // Si varias flechas van de la misma casilla a la misma casilla (p. ej. una jugada que
  // sirve a varias variantes), se unen en una sola blanca.
  const merged = new Map<string, Arrow>()
  for (const arrow of arrows) {
    const key = `${arrow.from}-${arrow.to}`
    const seen = merged.get(key)
    merged.set(key, seen === undefined ? arrow : { ...arrow, color: MERGED_COLOR })
  }

  return (
    <svg className="arrows" viewBox="0 0 8 8" aria-hidden="true">
      {[...merged].map(([key, { from, to, color }]) => {
        // Un solo polígono de esquinas rectas; en L si es un salto de caballo.
        const points = arrowPoints(center(from), center(to))
          .map((p) => p.join(','))
          .join(' ')
        return (
          <polygon
            key={key}
            points={points}
            className={color === MERGED_COLOR ? 'merged' : undefined}
            style={color ? { color } : undefined}
          />
        )
      })}
    </svg>
  )
}

/** Centro de una casilla en las coordenadas de las capas SVG (8×8; y crece hacia abajo). */
function squareCenter(sq: Square, flipped: boolean): [number, number] {
  const file = fileOf(sq)
  const rank = rankOf(sq)
  const col = flipped ? 7 - file : file
  const row = flipped ? rank : 7 - rank
  return [col + 0.5, row + 0.5]
}

/** Vértices de una flecha entre dos casillas, en el formato de `points` de SVG. */
function arrowPath(from: Square, to: Square, flipped: boolean): string {
  return arrowPoints(squareCenter(from, flipped), squareCenter(to, flipped))
    .map((p) => p.join(','))
    .join(' ')
}

/**
 * Capa con lo dibujado a mano: flechas, círculos y, mientras se arrastra con el clic
 * derecho, la flecha (o el círculo) que se está dibujando, semitransparente.
 */
function DrawingLayer({
  drawing,
  sketch,
  flipped,
}: {
  drawing: Drawing
  sketch: Sketch | null
  flipped: boolean
}) {
  const circle = (sq: Square, color: DrawColor, key: string, className?: string) => {
    const [cx, cy] = squareCenter(sq, flipped)
    return (
      <circle
        key={key}
        cx={cx}
        cy={cy}
        r={0.45}
        className={className}
        style={{ color: DRAW_COLORS[color] }}
      />
    )
  }
  const arrow = (from: Square, to: Square, color: DrawColor, key: string, className?: string) => (
    <polygon
      key={key}
      points={arrowPath(from, to, flipped)}
      className={className}
      style={{ color: DRAW_COLORS[color] }}
    />
  )

  return (
    <svg className="arrows drawn" viewBox="0 0 8 8" aria-hidden="true">
      {drawing.circles.map((c) => circle(c.square, c.color, `c-${c.square}`))}
      {drawing.arrows.map((a) => arrow(a.from, a.to, a.color, `a-${a.from}-${a.to}`))}
      {sketch !== null &&
        sketch.over !== null &&
        (sketch.over === sketch.from
          ? circle(sketch.from, sketch.color, 'sketch', 'sketch')
          : arrow(sketch.from, sketch.over, sketch.color, 'sketch', 'sketch'))}
    </svg>
  )
}

/**
 * Desplazamiento inicial de una pieza que se desliza de `from` a `to`, en variables
 * CSS (`--dx`, `--dy`). En `translate`, 100% = el tamaño de la propia pieza = una casilla.
 */
function slideFrom(from: Square, to: Square, flipped: boolean): CSSProperties {
  const sign = flipped ? -1 : 1
  const dx = (fileOf(from) - fileOf(to)) * sign
  const dy = (rankOf(to) - rankOf(from)) * sign // en pantalla, y crece hacia abajo
  return { '--dx': `${dx * 100}%`, '--dy': `${dy * 100}%` } as CSSProperties
}
