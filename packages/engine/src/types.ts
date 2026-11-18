// T1.1 — Tipos básicos del motor
//
// ── Mini-guía de TypeScript para este fichero ────────────────────────────
// `type Nombre = ...`    define un ALIAS de tipo. No genera código: solo
//                        existe mientras programas, para que el editor y
//                        `tsc` detecten errores.
// `'w' | 'b'`            tipo UNIÓN de literales: solo admite exactamente
//                        esos valores. `const c: Color = 'x'` da error.
// `{ a: number }`        tipo OBJETO: describe qué campos tiene y de qué tipo.
// `campo?: T`            campo OPCIONAL: puede no estar.
// `readonly campo`       no se puede reasignar (nos ayuda con la inmutabilidad).
// `export`               permite importarlo desde otros ficheros.
// ─────────────────────────────────────────────────────────────────────────

/** Bando: blancas ('w', white) o negras ('b', black). Igual que en FEN. */
export type Color = 'w' | 'b'

/**
 * Tipo de pieza, con la letra que usa la notación FEN:
 * p = peón, n = caballo (kNight), b = alfil, r = torre, q = dama, k = rey.
 */
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'

/** Una pieza concreta: de qué bando es y qué tipo es. */
export type Piece = {
  readonly color: Color
  readonly type: PieceType
}

/**
 * Casilla del tablero como número entero de 0 a 63.
 *
 * Convención: índice = fila * 8 + columna, con columna y fila empezando en 0.
 *   a1 = 0,  b1 = 1, ..., h1 = 7
 *   a2 = 8,  ...
 *   a8 = 56, ..., h8 = 63
 *
 * Es solo un alias de `number`: TypeScript no impide pasarle un 99,
 * por eso las funciones de `square.ts` validan cuando hace falta.
 */
export type Square = number

/** Piezas en las que puede promocionar un peón. */
export type PromotionType = Exclude<PieceType, 'p' | 'k'>
//                          ↑ `Exclude<A, B>` = los valores de A quitando los de B.
//                            Aquí: 'n' | 'b' | 'r' | 'q'.

/**
 * Un movimiento, igual que en la notación UCI ('e2e4', 'e7e8q').
 * Lo demás (si captura, si es enroque, al paso...) se deduce de la posición:
 * así un movimiento es fácil de crear desde la interfaz (clic en origen y destino).
 * El enroque se representa como el movimiento del rey: e1→g1 / e1→c1.
 */
export type Move = {
  readonly from: Square
  readonly to: Square
  /** Solo si un peón llega a la última fila: en qué pieza se convierte. */
  readonly promotion?: PromotionType
}

/** Derechos de enroque que aún conserva cada bando. */
export type CastlingRights = {
  readonly whiteKingside: boolean // O-O blancas   (K en FEN)
  readonly whiteQueenside: boolean // O-O-O blancas (Q en FEN)
  readonly blackKingside: boolean // O-O negras    (k en FEN)
  readonly blackQueenside: boolean // O-O-O negras  (q en FEN)
}

/**
 * Posición completa: todo lo necesario para saber qué se puede jugar.
 * Contiene exactamente la misma información que una cadena FEN.
 */
export type Position = {
  /**
   * Las 64 casillas, indexadas por `Square`. `null` = casilla vacía.
   * `ReadonlyArray<T>` es un array que no se puede modificar
   * (no tiene `push`, ni se puede hacer `board[3] = ...`).
   */
  readonly board: ReadonlyArray<Piece | null>
  /** A quién le toca mover. */
  readonly turn: Color
  readonly castling: CastlingRights
  /** Casilla donde se podría capturar al paso, o `null` si no hay. */
  readonly enPassant: Square | null
  /** Medias jugadas desde la última captura o movimiento de peón (regla de 50). */
  readonly halfmoveClock: number
  /** Número de jugada; empieza en 1 y sube tras cada jugada de las negras. */
  readonly fullmoveNumber: number
}

/** Cómo está la partida en una posición. */
export type GameResult = 'ongoing' | 'checkmate' | 'stalemate'

export type GameStatus = {
  readonly result: GameResult
  /** true si el bando al que le toca está en jaque (también en el mate). */
  readonly inCheck: boolean
}
