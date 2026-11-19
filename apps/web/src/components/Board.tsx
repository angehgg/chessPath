// T5.1 — Tablero estático: dibuja una `Position` del motor.
//
// React en 30 segundos:
// - Un componente es una función que recibe "props" (sus parámetros) y devuelve JSX,
//   que parece HTML pero es JavaScript: `{expresión}` mete un valor dentro.
// - Para pintar listas se usa `.map(...)`, y cada elemento necesita una `key` única.
// - `className` es el `class` de HTML (en JS `class` es palabra reservada).

import {
  makeSquare,
  type Move,
  pieceAt,
  type Piece,
  type Position,
  type Square,
} from '@chesspath/engine'
import { type PointerEvent, useRef, useState } from 'react'
import './Board.css'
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
}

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

/** Píxeles que hay que mover el puntero para que deje de ser un clic. */
const DRAG_THRESHOLD = 4

const NO_TARGETS: ReadonlySet<Square> = new Set()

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
}: BoardProps) {
  // `useRef` guarda una referencia al <div> del tablero (para medir su tamaño).
  // `useState` guarda datos del componente; al cambiarlos, React lo vuelve a pintar.
  const boardRef = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)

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
    if (e.button !== 0 || drag !== null) return // solo botón principal, un arrastre a la vez
    const sq = squareAt(e.clientX, e.clientY)
    if (sq === null) return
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
    if (drag === null || e.pointerId !== drag.pointerId) return
    const moved =
      drag.moved || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > DRAG_THRESHOLD
    setDrag({ ...drag, x: e.clientX, y: e.clientY, moved, over: squareAt(e.clientX, e.clientY) })
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (drag === null || e.pointerId !== drag.pointerId) return
    // Si apenas se movió, es un clic: se "suelta" en la misma casilla.
    onRelease?.(drag.from, drag.moved ? squareAt(e.clientX, e.clientY) : drag.from)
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
      onPointerCancel={() => setDrag(null)}
    >
      {ranks.map((rank) =>
        files.map((file) => {
          const sq = makeSquare(file, rank)
          const piece = pieceAt(position, sq)
          const isLight = (file + rank) % 2 === 1 // a1 (0+0) es oscura
          const name = `${FILE_LETTERS[file]}${rank + 1}`
          const classes = [
            'square',
            isLight ? 'light' : 'dark',
            sq === selected && 'selected',
            lastMove !== null && (sq === lastMove.from || sq === lastMove.to) && 'last-move',
            sq === checkSquare && 'in-check',
            targets.has(sq) && (piece ? 'target-capture' : 'target'),
            drag?.moved && sq === drag.from && 'drag-origin',
            drag?.moved && sq === drag.over && 'drag-over',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <div key={sq} className={classes} data-square={name}>
              {file === leftFile && <span className="coord coord-rank">{rank + 1}</span>}
              {rank === bottomRank && (
                <span className="coord coord-file">{FILE_LETTERS[file]}</span>
              )}
              {piece && (
                <img
                  className="piece"
                  src={pieceImage(piece)}
                  alt={`${PIECE_NAMES[piece.type]} ${piece.color === 'w' ? 'blanco' : 'negro'} en ${name}`}
                  draggable={false}
                />
              )}
            </div>
          )
        }),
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
