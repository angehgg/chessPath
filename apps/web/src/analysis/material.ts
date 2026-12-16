// Contador de piezas, como en chess.com: qué ha capturado cada bando y quién va
// ganando en material (peón = 1, caballo y alfil = 3, torre = 5, dama = 9).
//
// Se calcula SOLO con la posición: se cuentan las piezas que quedan en el tablero y
// se comparan con las del principio. Así sirve para cualquier jugada que se esté viendo.
// (Si un peón corona, cuenta como peón capturado y su dama nueva suma en el material:
// igual que hace chess.com.)

import { type Color, type PieceType, pieceAt, type Position } from '@chesspath/engine'

/** Piezas que se pueden capturar, en el orden en que se muestran. */
const ORDER = ['p', 'n', 'b', 'r', 'q'] as const
type CapturableType = (typeof ORDER)[number]

/** Cuántas hay de cada una al empezar la partida (por bando). */
const START: Record<CapturableType, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 }

/** Valor de cada pieza en peones. */
export const PIECE_VALUE: Record<CapturableType, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 }

export type Material = {
  /** Piezas que ha capturado cada bando (del otro color), de menos a más valor. */
  captured: Record<Color, PieceType[]>
  /** Ventaja de material de cada bando: positiva para el que va ganando, 0 para el otro. */
  advantage: Record<Color, number>
}

export function materialOf(position: Position): Material {
  const count = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } }
  const points = { w: 0, b: 0 }
  for (let sq = 0; sq < 64; sq++) {
    const piece = pieceAt(position, sq)
    if (!piece || piece.type === 'k') continue
    count[piece.color][piece.type]++
    points[piece.color] += PIECE_VALUE[piece.type]
  }

  /** Piezas de `color` que faltan en el tablero (= las que le ha capturado el otro). */
  const missing = (color: Color): PieceType[] =>
    ORDER.flatMap((t) => Array<PieceType>(Math.max(0, START[t] - count[color][t])).fill(t))

  const diff = points.w - points.b
  return {
    captured: { w: missing('b'), b: missing('w') },
    advantage: { w: Math.max(0, diff), b: Math.max(0, -diff) },
  }
}
