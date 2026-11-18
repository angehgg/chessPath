// T1.4 — FEN: leer y escribir posiciones como texto
//
// Una FEN tiene 6 campos separados por espacios:
//   rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
//   tablero | turno | enroques | al paso | medias jugadas | nº de jugada
// Tablero: filas de la 8 a la 1, separadas por '/'. Mayúscula = blanca,
// minúscula = negra, un número = esa cantidad de casillas vacías.

import { makeSquare, rankOf, squareFromName, squareName } from './square'
import type { CastlingRights, Color, Piece, PieceType, Position, Square } from './types'

/** FEN de la posición inicial. */
export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

const PIECE_TYPES = 'pnbrqk'

function isPieceType(ch: string): ch is PieceType {
  return ch.length === 1 && PIECE_TYPES.includes(ch)
}

/** 'P' → peón blanco, 'n' → caballo negro... o `null` si no es una letra de pieza. */
export function pieceFromChar(ch: string): Piece | null {
  const lower = ch.toLowerCase()
  if (!isPieceType(lower)) return null
  return { color: ch === lower ? 'b' : 'w', type: lower }
}

/** Lo contrario de `pieceFromChar`. */
export function pieceToChar(piece: Piece): string {
  return piece.color === 'w' ? piece.type.toUpperCase() : piece.type
}

function parseBoard(text: string): (Piece | null)[] {
  const rows = text.split('/')
  if (rows.length !== 8) throw new Error(`FEN: el tablero debe tener 8 filas, tiene ${rows.length}`)
  const board = new Array<Piece | null>(64).fill(null)
  rows.forEach((row, i) => {
    const rank = 7 - i // la primera fila de la FEN es la 8
    let file = 0
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') {
        file += Number(ch)
      } else {
        const piece = pieceFromChar(ch)
        if (piece === null) throw new Error(`FEN: carácter de pieza inválido '${ch}'`)
        if (file > 7) throw new Error(`FEN: la fila ${rank + 1} tiene más de 8 casillas`)
        board[makeSquare(file, rank)] = piece
        file++
      }
    }
    if (file !== 8) throw new Error(`FEN: la fila ${rank + 1} tiene ${file} casillas, no 8`)
  })
  return board
}

function parseCastling(text: string): CastlingRights {
  if (text === '-') {
    return {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    }
  }
  if (!/^K?Q?k?q?$/.test(text)) throw new Error(`FEN: enroques inválidos '${text}'`)
  return {
    whiteKingside: text.includes('K'),
    whiteQueenside: text.includes('Q'),
    blackKingside: text.includes('k'),
    blackQueenside: text.includes('q'),
  }
}

function parseCounter(text: string, min: number, name: string): number {
  if (!/^\d+$/.test(text)) throw new Error(`FEN: ${name} no es un número: '${text}'`)
  const n = Number(text)
  if (n < min) throw new Error(`FEN: ${name} debe ser al menos ${min}`)
  return n
}

/** Convierte una FEN en `Position`. Lanza un `Error` si la FEN no es válida. */
export function parseFen(fen: string): Position {
  const fields = fen.trim().split(/\s+/)
  if (fields.length !== 6) throw new Error(`FEN: se esperaban 6 campos, hay ${fields.length}`)
  const [boardText, turnText, castlingText, epText, halfText, fullText] = fields as [
    string,
    string,
    string,
    string,
    string,
    string,
  ]

  if (turnText !== 'w' && turnText !== 'b') throw new Error(`FEN: turno inválido '${turnText}'`)
  const turn: Color = turnText

  let enPassant: Square | null = null
  if (epText !== '-') {
    enPassant = squareFromName(epText)
    const expectedRank = turn === 'w' ? 5 : 2 // fila 6 si mueven blancas, fila 3 si negras
    if (enPassant === null || rankOf(enPassant) !== expectedRank) {
      throw new Error(`FEN: casilla al paso inválida '${epText}'`)
    }
  }

  return {
    board: parseBoard(boardText),
    turn,
    castling: parseCastling(castlingText),
    enPassant,
    halfmoveClock: parseCounter(halfText, 0, 'el contador de medias jugadas'),
    fullmoveNumber: parseCounter(fullText, 1, 'el número de jugada'),
  }
}

function boardToFen(pos: Position): string {
  const rows: string[] = []
  for (let rank = 7; rank >= 0; rank--) {
    let row = ''
    let empty = 0
    for (let file = 0; file < 8; file++) {
      const piece = pos.board[makeSquare(file, rank)] ?? null
      if (piece === null) {
        empty++
      } else {
        if (empty > 0) row += String(empty)
        empty = 0
        row += pieceToChar(piece)
      }
    }
    if (empty > 0) row += String(empty)
    rows.push(row)
  }
  return rows.join('/')
}

function castlingToFen(c: CastlingRights): string {
  const s =
    (c.whiteKingside ? 'K' : '') +
    (c.whiteQueenside ? 'Q' : '') +
    (c.blackKingside ? 'k' : '') +
    (c.blackQueenside ? 'q' : '')
  return s === '' ? '-' : s
}

/** Convierte una `Position` en su FEN. `toFen(parseFen(f)) === f` para toda FEN válida. */
export function toFen(pos: Position): string {
  return [
    boardToFen(pos),
    pos.turn,
    castlingToFen(pos.castling),
    pos.enPassant === null ? '-' : squareName(pos.enPassant),
    String(pos.halfmoveClock),
    String(pos.fullmoveNumber),
  ].join(' ')
}
