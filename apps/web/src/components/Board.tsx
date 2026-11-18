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
  onSquareClick?: (sq: Square) => void
}

const NO_TARGETS: ReadonlySet<Square> = new Set()

export function Board({
  position,
  flipped = false,
  selected = null,
  targets = NO_TARGETS,
  lastMove = null,
  checkSquare = null,
  onSquareClick,
}: BoardProps) {
  // En pantalla se pinta de arriba abajo y de izquierda a derecha.
  const ranks = flipped ? UP : DOWN
  const files = flipped ? DOWN : UP
  const bottomRank = ranks[7]
  const leftFile = files[0]

  return (
    <div className="board" aria-label="Tablero de ajedrez">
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
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <div
              key={sq}
              className={classes}
              data-square={name}
              onClick={() => onSquareClick?.(sq)}
            >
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
    </div>
  )
}
