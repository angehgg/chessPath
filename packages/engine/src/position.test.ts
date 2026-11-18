import { describe, expect, it } from 'vitest'
import { emptyPosition, initialPosition, pieceAt } from './position'
import { squareFromName } from './square'
import type { Square } from './types'

/** Ayuda de los tests: 'e4' → 28 (falla si el nombre no es válido). */
function sq(name: string): Square {
  const s = squareFromName(name)
  if (s === null) throw new Error(`casilla inválida en el test: ${name}`)
  return s
}

describe('emptyPosition', () => {
  it('tiene 64 casillas vacías', () => {
    const pos = emptyPosition()
    expect(pos.board).toHaveLength(64)
    expect(pos.board.every((p) => p === null)).toBe(true)
  })
  it('valores por defecto', () => {
    const pos = emptyPosition()
    expect(pos.turn).toBe('w')
    expect(pos.enPassant).toBeNull()
    expect(pos.halfmoveClock).toBe(0)
    expect(pos.fullmoveNumber).toBe(1)
    expect(pos.castling).toEqual({
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    })
  })
})

describe('initialPosition', () => {
  it('reyes y damas en su sitio', () => {
    const pos = initialPosition()
    expect(pieceAt(pos, sq('e1'))).toEqual({ color: 'w', type: 'k' })
    expect(pieceAt(pos, sq('d1'))).toEqual({ color: 'w', type: 'q' })
    expect(pieceAt(pos, sq('e8'))).toEqual({ color: 'b', type: 'k' })
    expect(pieceAt(pos, sq('d8'))).toEqual({ color: 'b', type: 'q' })
  })
  it('primera fila completa', () => {
    const pos = initialPosition()
    const expected = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']
    for (let f = 0; f < 8; f++) {
      expect(pieceAt(pos, f)?.type).toBe(expected[f])
      expect(pieceAt(pos, 56 + f)?.type).toBe(expected[f])
    }
  })
  it('peones en las filas 2 y 7', () => {
    const pos = initialPosition()
    for (const file of 'abcdefgh') {
      expect(pieceAt(pos, sq(`${file}2`))).toEqual({ color: 'w', type: 'p' })
      expect(pieceAt(pos, sq(`${file}7`))).toEqual({ color: 'b', type: 'p' })
    }
  })
  it('centro vacío y 32 piezas en total', () => {
    const pos = initialPosition()
    expect(pieceAt(pos, sq('e4'))).toBeNull()
    expect(pos.board.filter((p) => p !== null)).toHaveLength(32)
  })
  it('todos los enroques disponibles y turno de blancas', () => {
    const pos = initialPosition()
    expect(pos.turn).toBe('w')
    expect(pos.castling).toEqual({
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    })
  })
})
