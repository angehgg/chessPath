// Hash Zobrist de 64 bits de una posición, compatible con Polyglot.
//
// Idea: a cada «hecho» de la posición (pieza X en la casilla Y, derecho de enroque,
// columna al paso, turno) le corresponde un número aleatorio de 64 bits. El hash es
// el XOR de los números de todos los hechos ciertos. Como XOR se deshace a sí mismo
// (a ^ b ^ b = a), al jugar basta con quitar lo que deja de ser cierto y poner lo
// nuevo: unas pocas operaciones por jugada, sin recorrer el tablero.
//
// Qué entra en el hash: piezas, turno, derechos de enroque y la casilla al paso.
// Qué NO: los relojes (regla de 50 y número de jugada). Así, la misma posición
// alcanzada por distintos caminos (transposición) da el mismo hash.
//
// Al paso: solo cuenta si la captura al paso es LEGAL (tras 1.e4 no hay ningún peón
// negro que pueda tomar, así que el hash es el mismo que sin casilla al paso).
// Enroque: cuenta el DERECHO (rey y torre sin mover), no si se puede enrocar ya.
//
// 64 bits = dos mitades de 32 bits (alta y baja), sin BigInt.

import { isLegalMove } from './legal'
import { POLYGLOT_RANDOM } from './polyglotRandom'
import { fileOf, offsetSquare, rankOf } from './square'
import type { Move, Piece, PieceType, Position, Square } from './types'

/** Hash de 64 bits en dos mitades sin signo. */
export type ZobristKey = { readonly hi: number; readonly lo: number }

const PIECE_INDEX: Record<PieceType, number> = { p: 0, n: 1, b: 2, r: 3, q: 4, k: 5 }
const CASTLE_OFFSET = 768
const EP_OFFSET = 772
const TURN_OFFSET = 780

/** Índice de la tabla para una pieza en una casilla. */
function pieceIndex(piece: Piece, sq: Square): number {
  const kind = 2 * PIECE_INDEX[piece.type] + (piece.color === 'w' ? 1 : 0)
  return 64 * kind + sq
}

/**
 * Acumulador mutable: se usa dentro de este módulo para no crear un objeto por
 * cada XOR. Hacia fuera solo salen `ZobristKey` inmutables.
 */
class Acc {
  hi: number
  lo: number
  constructor(key: ZobristKey = { hi: 0, lo: 0 }) {
    this.hi = key.hi
    this.lo = key.lo
  }
  xor(index: number) {
    this.hi ^= POLYGLOT_RANDOM[2 * index]!
    this.lo ^= POLYGLOT_RANDOM[2 * index + 1]!
  }
  key(): ZobristKey {
    return { hi: this.hi >>> 0, lo: this.lo >>> 0 }
  }
}

/**
 * Columna (0–7) de la casilla al paso SI cuenta para el hash, o -1 si no.
 * Cuenta solo si algún peón del bando que mueve puede capturar al paso legalmente.
 */
export function enPassantHashFile(pos: Position): number {
  const ep = pos.enPassant
  if (ep === null) return -1
  // Los peones que podrían capturar están en diagonal «detrás» de la casilla al paso.
  const back = pos.turn === 'w' ? -1 : 1
  for (const df of [-1, 1]) {
    const from = offsetSquare(ep, df, back)
    if (from === null) continue
    const piece = pos.board[from]
    if (piece?.type === 'p' && piece.color === pos.turn && isLegalMove(pos, { from, to: ep }))
      return fileOf(ep)
  }
  return -1
}

/** Hash completo de una posición (recorre las 64 casillas). */
export function hashPosition(pos: Position): ZobristKey {
  const acc = new Acc()
  for (let sq = 0; sq < 64; sq++) {
    const piece = pos.board[sq]
    if (piece) acc.xor(pieceIndex(piece, sq))
  }
  xorCastling(acc, pos)
  const epFile = enPassantHashFile(pos)
  if (epFile >= 0) acc.xor(EP_OFFSET + epFile)
  if (pos.turn === 'w') acc.xor(TURN_OFFSET)
  return acc.key()
}

function xorCastling(acc: Acc, pos: Position) {
  const c = pos.castling
  if (c.whiteKingside) acc.xor(CASTLE_OFFSET)
  if (c.whiteQueenside) acc.xor(CASTLE_OFFSET + 1)
  if (c.blackKingside) acc.xor(CASTLE_OFFSET + 2)
  if (c.blackQueenside) acc.xor(CASTLE_OFFSET + 3)
}

/**
 * Hash de `after` a partir del de `before` (posición antes de `move`), sin recorrer
 * el tablero: solo las casillas que cambian, los enroques y el al paso.
 * `after` debe ser `applyMove(before, move)`.
 */
export function updateHash(
  key: ZobristKey,
  before: Position,
  move: Move,
  after: Position,
): ZobristKey {
  const acc = new Acc(key)
  const mover = before.board[move.from]
  if (!mover) throw new Error('updateHash: no hay pieza en la casilla de origen')

  // La pieza sale de su casilla y llega (quizá promocionada) a la de destino.
  acc.xor(pieceIndex(mover, move.from))
  acc.xor(pieceIndex(after.board[move.to] ?? mover, move.to))

  // Captura normal, o al paso (peón que va en diagonal a una casilla vacía).
  const target = before.board[move.to]
  if (target) acc.xor(pieceIndex(target, move.to))
  else if (mover.type === 'p' && fileOf(move.from) !== fileOf(move.to)) {
    const victim = offsetSquare(move.to, 0, mover.color === 'w' ? -1 : 1)!
    const piece = before.board[victim]
    if (piece) acc.xor(pieceIndex(piece, victim))
  }

  // Enroque: el rey se mueve dos columnas; la torre también se mueve.
  if (mover.type === 'k' && Math.abs(fileOf(move.to) - fileOf(move.from)) === 2) {
    const rank = rankOf(move.from)
    const kingside = fileOf(move.to) > fileOf(move.from)
    const rookFrom = rank * 8 + (kingside ? 7 : 0)
    const rookTo = rank * 8 + (kingside ? 5 : 3)
    const rook: Piece = { color: mover.color, type: 'r' }
    acc.xor(pieceIndex(rook, rookFrom))
    acc.xor(pieceIndex(rook, rookTo))
  }

  // Derechos de enroque y al paso: quitamos los de antes y ponemos los de después
  // (si no cambian, los dos XOR se anulan).
  xorCastling(acc, before)
  xorCastling(acc, after)
  const epBefore = enPassantHashFile(before)
  if (epBefore >= 0) acc.xor(EP_OFFSET + epBefore)
  const epAfter = enPassantHashFile(after)
  if (epAfter >= 0) acc.xor(EP_OFFSET + epAfter)

  // Cambia el turno.
  acc.xor(TURN_OFFSET)
  return acc.key()
}

/** Las dos mitades en hexadecimal, 16 cifras (para tests y depuración). */
export function keyToHex(key: ZobristKey): string {
  return key.hi.toString(16).padStart(8, '0') + key.lo.toString(16).padStart(8, '0')
}

/** Compara dos claves como enteros sin signo de 64 bits: <0, 0 o >0. */
export function compareKeys(a: ZobristKey, b: ZobristKey): number {
  return a.hi !== b.hi ? (a.hi < b.hi ? -1 : 1) : a.lo === b.lo ? 0 : a.lo < b.lo ? -1 : 1
}

export function sameKey(a: ZobristKey, b: ZobristKey): boolean {
  return a.hi === b.hi && a.lo === b.lo
}
