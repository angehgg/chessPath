// Formato binario de la base de aperturas: dos ficheros, LIBRO y NOMBRES.
//
// Este módulo lo usan TANTO el script de build (Node, para escribir) como el
// navegador (para leer), así que no puede usar nada exclusivo de ninguno de los dos.
//
// LIBRO (book.<hash>.bin) — exactamente el formato de libros Polyglot, sin cabecera.
//   Entradas de 16 bytes, big-endian, ordenadas por clave (y por peso, de mayor a menor):
//     u32 clave alta · u32 clave baja · u16 jugada · u16 peso · u32 learn (= 0)
//   Jugada (bits): 0–2 columna destino, 3–5 fila destino, 6–8 columna origen,
//   9–11 fila origen, 12–14 promoción (0 nada, 1 caballo, 2 alfil, 3 torre, 4 dama).
//   El enroque se escribe como «el rey captura su torre» (e1h1, e1a1, e8h8, e8a8).
//   Peso: cuántas líneas fuente pasan por esa jugada.
//   ¿Por qué Polyglot? Es un estándar: el fichero se puede comprobar con otras
//   herramientas, y los 4 bytes de `learn` que no usamos apenas pesan.
//
// NOMBRES (names.<hash>.bin) — formato propio.
//   Cabecera de 16 bytes: 'CPNM' · u16 versión · u16 reservado · u32 nº de entradas ·
//   u32 posición de la tabla de textos.
//   Entradas de 16 bytes, ordenadas por clave, SIN claves repetidas:
//     u32 clave alta · u32 clave baja · u16 ECO · u16 medias jugadas · u32 posición del nombre
//   ECO: letra (A=0 … E=4) × 100 + número; C60 → 260.
//   Tabla de textos: cada nombre una vez, como u16 longitud en bytes + UTF-8.
//   ¿Por qué así? Con entradas de tamaño fijo, la entrada i está en 16 + 16·i y la
//   búsqueda binaria es pura aritmética; los nombres (de longitud variable) van aparte,
//   y un nombre que se repite se guarda una sola vez.

import {
  compareKeys,
  type Move,
  type Position,
  type PromotionType,
  type ZobristKey,
} from '@chesspath/engine'

/** Contenido de manifest.json: los nombres (versionados) de los dos binarios. */
export type OpeningsManifest = { book: string; names: string }

export const ENTRY_SIZE = 16
export const NAMES_HEADER_SIZE = 16
const NAMES_MAGIC = 0x43504e4d // 'CPNM'
const NAMES_VERSION = 1

// --- Jugadas en formato Polyglot ---

const PROMO_CODE: Record<PromotionType, number> = { n: 1, b: 2, r: 3, q: 4 }
const PROMO_TYPE: (PromotionType | undefined)[] = [undefined, 'n', 'b', 'r', 'q']

/** Jugada → u16 de Polyglot. `pos` es la posición ANTES de la jugada (para el enroque). */
export function encodeMove(pos: Position, move: Move): number {
  let to = move.to
  const piece = pos.board[move.from]
  // Enroque: el rey va dos columnas → en Polyglot, a la casilla de su torre.
  if (piece?.type === 'k' && Math.abs((move.to % 8) - (move.from % 8)) === 2)
    to = move.to > move.from ? move.from + 3 : move.from - 4
  const promo = move.promotion ? PROMO_CODE[move.promotion] : 0
  return (promo << 12) | (move.from << 6) | to
}

/** u16 de Polyglot → jugada. `pos` es la posición desde la que se juega. */
export function decodeMove(pos: Position, code: number): Move {
  const from = (code >> 6) & 63
  let to = code & 63
  const promotion = PROMO_TYPE[(code >> 12) & 7]
  const piece = pos.board[from]
  const target = pos.board[to]
  // «El rey captura su torre» = enroque: el destino real es g o c.
  if (piece?.type === 'k' && target?.type === 'r' && target.color === piece.color)
    to = to > from ? from + 2 : from - 2
  return promotion ? { from, to, promotion } : { from, to }
}

// --- Escritura ---

export type BookEntry = { key: ZobristKey; move: number; weight: number }

/** Escribe el LIBRO: ordena por clave y, con la misma clave, por peso descendente. */
export function writeBook(entries: readonly BookEntry[]): Uint8Array {
  const sorted = [...entries].sort((a, b) => compareKeys(a.key, b.key) || b.weight - a.weight)
  const bytes = new Uint8Array(sorted.length * ENTRY_SIZE)
  const view = new DataView(bytes.buffer)
  sorted.forEach((e, i) => {
    const at = i * ENTRY_SIZE
    view.setUint32(at, e.key.hi)
    view.setUint32(at + 4, e.key.lo)
    view.setUint16(at + 8, e.move)
    view.setUint16(at + 10, Math.min(e.weight, 0xffff))
    view.setUint32(at + 12, 0)
  })
  return bytes
}

export type NameEntry = { key: ZobristKey; eco: string; name: string; plies: number }

/** 'C60' → 260. Lanza si no tiene el formato de un código ECO. */
export function ecoToCode(eco: string): number {
  const m = /^([A-E])(\d\d)$/.exec(eco)
  if (!m) throw new Error(`Código ECO no válido: ${eco}`)
  return (m[1]!.charCodeAt(0) - 65) * 100 + Number(m[2])
}

/** 260 → 'C60'. */
export function codeToEco(code: number): string {
  return String.fromCharCode(65 + Math.floor(code / 100)) + String(code % 100).padStart(2, '0')
}

/** Escribe NOMBRES. Las claves tienen que ser únicas (los conflictos se resuelven antes). */
export function writeNames(entries: readonly NameEntry[]): Uint8Array {
  const sorted = [...entries].sort((a, b) => compareKeys(a.key, b.key))
  for (let i = 1; i < sorted.length; i++)
    if (compareKeys(sorted[i - 1]!.key, sorted[i]!.key) === 0)
      throw new Error('writeNames: clave repetida')

  // Tabla de textos, sin repetir nombres.
  const encoder = new TextEncoder()
  const offsets = new Map<string, number>()
  const chunks: Uint8Array[] = []
  let size = 0
  for (const e of sorted) {
    if (offsets.has(e.name)) continue
    const text = encoder.encode(e.name)
    const chunk = new Uint8Array(2 + text.length)
    new DataView(chunk.buffer).setUint16(0, text.length)
    chunk.set(text, 2)
    offsets.set(e.name, size)
    chunks.push(chunk)
    size += chunk.length
  }

  const stringsAt = NAMES_HEADER_SIZE + sorted.length * ENTRY_SIZE
  const bytes = new Uint8Array(stringsAt + size)
  const view = new DataView(bytes.buffer)
  view.setUint32(0, NAMES_MAGIC)
  view.setUint16(4, NAMES_VERSION)
  view.setUint32(8, sorted.length)
  view.setUint32(12, stringsAt)
  sorted.forEach((e, i) => {
    const at = NAMES_HEADER_SIZE + i * ENTRY_SIZE
    view.setUint32(at, e.key.hi)
    view.setUint32(at + 4, e.key.lo)
    view.setUint16(at + 8, ecoToCode(e.eco))
    view.setUint16(at + 10, Math.min(e.plies, 0xffff))
    view.setUint32(at + 12, offsets.get(e.name)!)
  })
  let at = stringsAt
  for (const chunk of chunks) {
    bytes.set(chunk, at)
    at += chunk.length
  }
  return bytes
}

// --- Lectura (sin crear objetos por entrada: se lee del buffer al buscar) ---

/**
 * Primera entrada con clave >= `key` (búsqueda binaria). Las entradas empiezan en
 * `base` y miden ENTRY_SIZE; la clave son los 8 primeros bytes de cada una.
 */
function lowerBound(view: DataView, base: number, count: number, key: ZobristKey): number {
  let lo = 0
  let hi = count
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    const at = base + mid * ENTRY_SIZE
    const h = view.getUint32(at)
    const l = view.getUint32(at + 4)
    const less = h < key.hi || (h === key.hi && l < key.lo)
    if (less) lo = mid + 1
    else hi = mid
  }
  return lo
}

function keyAt(view: DataView, at: number, key: ZobristKey): boolean {
  return view.getUint32(at) === key.hi && view.getUint32(at + 4) === key.lo
}

export class BookReader {
  private readonly view: DataView
  readonly count: number

  constructor(buffer: ArrayBuffer) {
    if (buffer.byteLength % ENTRY_SIZE !== 0) throw new Error('Libro: tamaño no válido')
    this.view = new DataView(buffer)
    this.count = buffer.byteLength / ENTRY_SIZE
  }

  /** Jugadas (u16 de Polyglot) y pesos para `key`, en el orden del fichero. */
  entries(key: ZobristKey): { move: number; weight: number }[] {
    const out: { move: number; weight: number }[] = []
    // Las entradas con la misma clave están seguidas: desde la primera, hasta que cambie.
    for (let i = lowerBound(this.view, 0, this.count, key); i < this.count; i++) {
      const at = i * ENTRY_SIZE
      if (!keyAt(this.view, at, key)) break
      out.push({ move: this.view.getUint16(at + 8), weight: this.view.getUint16(at + 10) })
    }
    return out
  }

  has(key: ZobristKey): boolean {
    const i = lowerBound(this.view, 0, this.count, key)
    return i < this.count && keyAt(this.view, i * ENTRY_SIZE, key)
  }
}

export class NamesReader {
  private readonly view: DataView
  private readonly bytes: Uint8Array
  private readonly decoder = new TextDecoder()
  readonly count: number
  private readonly stringsAt: number

  constructor(buffer: ArrayBuffer) {
    this.view = new DataView(buffer)
    this.bytes = new Uint8Array(buffer)
    if (buffer.byteLength < NAMES_HEADER_SIZE || this.view.getUint32(0) !== NAMES_MAGIC)
      throw new Error('Nombres: el fichero no es del formato esperado')
    if (this.view.getUint16(4) !== NAMES_VERSION) throw new Error('Nombres: versión no soportada')
    this.count = this.view.getUint32(8)
    this.stringsAt = this.view.getUint32(12)
  }

  /** Nombre de la posición `key`, o `null` si no tiene. */
  get(key: ZobristKey): { eco: string; name: string; plies: number } | null {
    const i = lowerBound(this.view, NAMES_HEADER_SIZE, this.count, key)
    const at = NAMES_HEADER_SIZE + i * ENTRY_SIZE
    if (i >= this.count || !keyAt(this.view, at, key)) return null
    const textAt = this.stringsAt + this.view.getUint32(at + 12)
    const length = this.view.getUint16(textAt)
    return {
      eco: codeToEco(this.view.getUint16(at + 8)),
      plies: this.view.getUint16(at + 10),
      name: this.decoder.decode(this.bytes.subarray(textAt + 2, textAt + 2 + length)),
    }
  }

  has(key: ZobristKey): boolean {
    const i = lowerBound(this.view, NAMES_HEADER_SIZE, this.count, key)
    return i < this.count && keyAt(this.view, NAMES_HEADER_SIZE + i * ENTRY_SIZE, key)
  }
}
