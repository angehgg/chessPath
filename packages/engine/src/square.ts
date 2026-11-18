// T1.2 — Utilidades de casillas
//
// TypeScript aquí:
// - `import type { X } from './types'` importa SOLO un tipo (no hay código que cargar).
// - `function f(a: number): string` → el parámetro `a` es number y devuelve string.
// - `Square | null` en el retorno → devuelve una casilla o `null` si no es válida.
//
// Pistas:
// - `Math.floor`, el operador `%` (resto) y `*` bastan para columna/fila.
// - Para las letras: 'abcdefgh'[i] da la letra; 'abcdefgh'.indexOf('e') da 4.
// - `nombre.length`, `nombre[0]`, `Number('4')` te serán útiles en `squareFromName`.
//
// Cuando implementes cada función, borra la línea `throw`.

import type { Square } from './types'

/** Columna de 0 (a) a 7 (h). Ej: fileOf(28) → 4 (e4 está en la columna e). */
export function fileOf(sq: Square): number {
  throw new Error(`TODO T1.2: fileOf(${sq})`)
}

/** Fila de 0 (fila 1) a 7 (fila 8). Ej: rankOf(28) → 3 (e4 está en la fila 4). */
export function rankOf(sq: Square): number {
  throw new Error(`TODO T1.2: rankOf(${sq})`)
}

/** Construye la casilla a partir de columna y fila (0-7). Ej: makeSquare(4, 3) → 28. */
export function makeSquare(file: number, rank: number): Square {
  throw new Error(`TODO T1.2: makeSquare(${file}, ${rank})`)
}

/** true si `sq` es un entero entre 0 y 63. Pista: `Number.isInteger`. */
export function isValidSquare(sq: number): boolean {
  throw new Error(`TODO T1.2: isValidSquare(${sq})`)
}

/** Nombre algebraico de la casilla. Ej: squareName(28) → 'e4'. */
export function squareName(sq: Square): string {
  throw new Error(`TODO T1.2: squareName(${sq})`)
}

/**
 * Lo contrario de `squareName`. Ej: squareFromName('e4') → 28.
 * Devuelve `null` si el texto no es una casilla válida ('z9', 'e', 'e44', '').
 */
export function squareFromName(name: string): Square | null {
  throw new Error(`TODO T1.2: squareFromName(${name})`)
}
