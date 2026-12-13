// Acceso a la base de aperturas detrás de una interfaz: el resto de la app no sabe
// si los datos vienen de los binarios, de memoria o de otro sitio.

import type { Move, Position, ZobristKey } from '@chesspath/engine'
import { BookReader, decodeMove, NamesReader } from './format'

export type OpeningName = { eco: string; name: string }

export type BookMove = { move: Move; weight: number }

export interface OpeningProvider {
  /** Nombre de la posición, si es la posición final de alguna línea de la base. */
  nameAt(key: ZobristKey): OpeningName | null
  /** Jugadas de teoría desde `pos` (cuyo hash es `key`), de más a menos jugada. */
  bookMoves(pos: Position, key: ZobristKey): BookMove[]
  /**
   * ¿Es una posición de teoría? Sí si tiene jugadas en el LIBRO o un nombre (las
   * posiciones finales de las líneas no tienen jugada siguiente, pero son teoría).
   */
  inTheory(key: ZobristKey): boolean
}

/** Proveedor sobre los dos binarios (LIBRO y NOMBRES) ya cargados. */
export class BinaryOpeningProvider implements OpeningProvider {
  private readonly book: BookReader
  private readonly names: NamesReader

  constructor(book: ArrayBuffer, names: ArrayBuffer) {
    this.book = new BookReader(book)
    this.names = new NamesReader(names)
  }

  nameAt(key: ZobristKey): OpeningName | null {
    const entry = this.names.get(key)
    return entry ? { eco: entry.eco, name: entry.name } : null
  }

  bookMoves(pos: Position, key: ZobristKey): BookMove[] {
    return this.book
      .entries(key)
      .map(({ move, weight }) => ({ move: decodeMove(pos, move), weight }))
  }

  inTheory(key: ZobristKey): boolean {
    return this.book.has(key) || this.names.has(key)
  }
}
