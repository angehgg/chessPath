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

describe('T2.2 piezas deslizantes', () => {
  it('torre en tablero vacío: 14 casillas', () => {
    expect(targets('8/8/8/8/3R4/8/8/8 w - - 0 1', 'd4')).toHaveLength(14)
  })
  it('alfil en tablero vacío: 13 casillas desde d4', () => {
    expect(targets('8/8/8/8/3B4/8/8/8 w - - 0 1', 'd4')).toHaveLength(13)
  })
  it('dama en tablero vacío: 27 casillas desde d4', () => {
    expect(targets('8/8/8/8/3Q4/8/8/8 w - - 0 1', 'd4')).toHaveLength(27)
  })
  it('se para antes de una pieza propia y captura la rival sin pasar de ella', () => {
    // Torre en a1, peón propio en a3, peón rival en c1.
    expect(targets('8/8/8/8/8/P7/8/R1p5 w - - 0 1', 'a1')).toEqual(['a2', 'b1', 'c1'])
  })
  it('en la posición inicial no se pueden mover', () => {
    const pos = initialPosition()
    for (const name of ['a1', 'c1', 'd1', 'f1', 'h1']) {
      expect(pseudoLegalMovesFrom(pos, sq(name))).toEqual([])
    }
  })
})

describe('T2.3 peones', () => {
  it('desde la fila inicial avanza 1 o 2', () => {
    expect(targets('8/8/8/8/8/8/4P3/8 w - - 0 1', 'e2')).toEqual(['e3', 'e4'])
    expect(targets('8/4p3/8/8/8/8/8/8 b - - 0 1', 'e7')).toEqual(['e5', 'e6'])
  })
  it('fuera de la fila inicial solo avanza 1', () => {
    expect(targets('8/8/8/8/8/4P3/8/8 w - - 0 1', 'e3')).toEqual(['e4'])
  })
  it('bloqueado delante no avanza (ni salta con el doble)', () => {
    expect(targets('8/8/8/8/8/4n3/4P3/8 w - - 0 1', 'e2')).toEqual([])
    expect(targets('8/8/8/8/4n3/8/4P3/8 w - - 0 1', 'e2')).toEqual(['e3'])
  })
  it('captura en diagonal solo piezas rivales', () => {
    expect(targets('8/8/8/8/8/3p1P2/4P3/8 w - - 0 1', 'e2')).toEqual(['d3', 'e3', 'e4'])
  })
  it('captura al paso', () => {
    // Las negras acaban de jugar d7-d5; el peón de e5 puede capturar en d6.
    expect(targets('8/8/8/3pP3/8/8/8/8 w - d6 0 1', 'e5')).toEqual(['d6', 'e6'])
  })
  it('promoción: 4 movimientos por casilla', () => {
    const moves = uciList(pseudoLegalMovesFrom(parseFen('3r4/4P3/8/8/8/8/8/8 w - - 0 1'), sq('e7')))
    expect(moves).toEqual(['e7d8b', 'e7d8n', 'e7d8q', 'e7d8r', 'e7e8b', 'e7e8n', 'e7e8q', 'e7e8r'])
  })
  it('posición inicial: 16 movimientos de peón y 20 en total', () => {
    const moves = pseudoLegalMoves(initialPosition())
    expect(moves).toHaveLength(20)
  })
})

describe('T2.4 enroque', () => {
  const both = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'

  it('con derechos y camino libre: enroque corto y largo', () => {
    expect(targets(both, 'e1')).toContain('g1')
    expect(targets(both, 'e1')).toContain('c1')
    expect(targets(both.replace(' w ', ' b '), 'e8')).toEqual(expect.arrayContaining(['g8', 'c8']))
  })
  it('sin derechos no hay enroque', () => {
    const t = targets('r3k2r/8/8/8/8/8/8/R3K2R w kq - 0 1', 'e1')
    expect(t).not.toContain('g1')
    expect(t).not.toContain('c1')
  })
  it('solo el derecho de ese lado', () => {
    const t = targets('r3k2r/8/8/8/8/8/8/R3K2R w Q - 0 1', 'e1')
    expect(t).not.toContain('g1')
    expect(t).toContain('c1')
  })
  it('con piezas en medio no hay enroque (también b1 en el largo)', () => {
    const t = targets('r3k2r/8/8/8/8/8/8/RN2K1NR w KQkq - 0 1', 'e1')
    expect(t).not.toContain('g1')
    expect(t).not.toContain('c1')
  })
  it('sin la torre en su casilla no hay enroque aunque el derecho diga que sí', () => {
    expect(targets('4k3/8/8/8/8/8/8/4K3 w KQ - 0 1', 'e1')).not.toContain('g1')
  })
})

describe('turno', () => {
  it('solo mueve el bando al que le toca', () => {
    expect(targets('8/8/8/8/3n4/8/8/8 w - - 0 1', 'd4')).toEqual([])
    expect(targets('8/8/8/8/3n4/8/8/8 b - - 0 1', 'd4')).toHaveLength(8)
  })
})

describe('posición inicial (caballos)', () => {
  it('caballos: 4 movimientos', () => {
    const knightMoves = pseudoLegalMoves(initialPosition()).filter(
      (m) => m.from === sq('b1') || m.from === sq('g1'),
    )
    expect(knightMoves).toHaveLength(4)
  })
})
