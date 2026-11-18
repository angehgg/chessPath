// T1.3 — Posición y posición inicial
//
// TypeScript aquí:
// - Para crear un objeto que cumple un tipo basta con escribirlo literal:
//     const p: Piece = { color: 'w', type: 'k' }
//   Si te falta un campo o te equivocas de valor, `tsc` te avisa.
// - `new Array(64).fill(null)` crea un array de 64 `null`.
// - `const` = variable que no se reasigna (úsalo por defecto). `let` = sí se reasigna.
// - Bucle clásico: `for (let i = 0; i < 8; i++) { ... }`
//
// Pistas:
// - Usa `makeSquare` de './square' para no calcular índices a mano.
// - En la posición inicial las piezas de la fila 1 son, de a a h: r n b q k b n r.
//
// Cuando implementes cada función, borra la línea `throw`.

import type { Position, Piece, Square } from './types'

/** Tablero vacío, turno de blancas, sin enroques ni al paso, contadores 0 y 1. */
export function emptyPosition(): Position {
  throw new Error('TODO T1.3: emptyPosition')
}

/** La posición de salida de una partida normal. */
export function initialPosition(): Position {
  throw new Error('TODO T1.3: initialPosition')
}

/** Pieza en la casilla, o `null` si está vacía. */
export function pieceAt(pos: Position, sq: Square): Piece | null {
  throw new Error(`TODO T1.3: pieceAt(${pos.turn}, ${sq})`)
  // Pista: con `noUncheckedIndexedAccess`, `pos.board[sq]` es de tipo
  // `Piece | null | undefined`. El operador `??` te ayuda: `x ?? null`
  // devuelve `x` salvo que sea null/undefined, en cuyo caso devuelve `null`.
}
