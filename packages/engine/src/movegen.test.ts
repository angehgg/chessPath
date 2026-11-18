import { describe, expect, it } from 'vitest'
import { parseFen } from './fen'
import { pseudoLegalMoves, pseudoLegalMovesFrom } from './movegen'
import { initialPosition } from './position'
import { sq, uciList } from './test-utils'

/** Destinos ('e4', 'f5'...) de la pieza en `from`, ordenados. */
function targets(fen: string, from: string): string[] {
  return uciList(pseudoLegalMovesFrom(parseFen(fen), sq(from))).map((m) => m.slice(2))
}

describe('T2.1 caballo', () => {
  it('en el centro tiene 8 saltos', () => {
    expect(targets('8/8/8/8/3N4/8/8/8 w - - 0 1', 'd4')).toEqual(
      ['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5'].sort(),
    )
  })
  it('en la esquina solo 2, sin dar la vuelta por el borde', () => {
    expect(targets('8/8/8/8/8/8/8/N7 w - - 0 1', 'a1')).toEqual(['b3', 'c2'])
  })
  it('no salta a casillas propias pero sí captura rivales', () => {
    expect(targets('8/8/8/8/8/1P6/2p5/N7 w - - 0 1', 'a1')).toEqual(['c2'])
  })
})

describe('T2.1 rey', () => {
  it('en el centro tiene 8 pasos', () => {
    expect(targets('8/8/8/8/3K4/8/8/8 w - - 0 1', 'd4')).toHaveLength(8)
  })
  it('en el borde h no da la vuelta a la columna a', () => {
    expect(targets('8/8/8/8/7K/8/8/8 w - - 0 1', 'h4')).toEqual(['g3', 'g4', 'g5', 'h3', 'h5'])
  })
})

describe('turno', () => {
  it('solo mueve el bando al que le toca', () => {
    expect(targets('8/8/8/8/3n4/8/8/8 w - - 0 1', 'd4')).toEqual([])
    expect(targets('8/8/8/8/3n4/8/8/8 b - - 0 1', 'd4')).toHaveLength(8)
  })
})

describe('posición inicial', () => {
  it('caballos: 4 movimientos', () => {
    const knightMoves = pseudoLegalMoves(initialPosition()).filter(
      (m) => m.from === sq('b1') || m.from === sq('g1'),
    )
    expect(knightMoves).toHaveLength(4)
  })
})
