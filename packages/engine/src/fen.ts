// T1.4 — FEN: leer y escribir posiciones como texto
//
// Una FEN tiene 6 campos separados por espacios:
//   rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
//   └──────────── tablero ──────────────────┘ │  │    │ │ └ nº de jugada
//                                             │  │    │ └ medias jugadas (regla 50)
//                                             │  │    └ casilla al paso o '-'
//                                             │  └ enroques ('KQkq', 'Kq', '-'...)
//                                             └ turno: 'w' o 'b'
// Tablero: filas de la 8 a la 1, separadas por '/'. Mayúscula = blanca,
// minúscula = negra, un número = esa cantidad de casillas vacías.
//
// TypeScript / JavaScript aquí:
// - `texto.split(' ')` → array de trozos. `.join('/')` hace lo contrario.
// - `for (const ch of texto)` recorre carácter a carácter.
// - `ch.toLowerCase()`, `ch === ch.toUpperCase()` para saber si es mayúscula.
// - `throw new Error('mensaje')` para FEN inválidas.
// - Template strings: `${a} ${b}` mete variables dentro de un texto.
//
// Cuando implementes cada función, borra la línea `throw`.

import type { Position } from './types'

/** FEN de la posición inicial. */
export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

/** Convierte una FEN en `Position`. Lanza un `Error` si la FEN no es válida. */
export function parseFen(fen: string): Position {
  throw new Error(`TODO T1.4: parseFen(${fen})`)
}

/** Convierte una `Position` en su FEN. `toFen(parseFen(f)) === f` para toda FEN válida. */
export function toFen(pos: Position): string {
  throw new Error(`TODO T1.4: toFen(${pos.turn})`)
}
