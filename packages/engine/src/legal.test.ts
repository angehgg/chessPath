import { describe, expect, it } from 'vitest'
import { parseFen } from './fen'
import { isInCheck, isLegalMove, legalMoves, legalMovesFrom } from './legal'
import { initialPosition } from './position'
import { fromUci, sq, uciList } from './test-utils'

function targets(fen: string, from: string): string[] {
  return uciList(legalMovesFrom(parseFen(fen), sq(from))).map((m) => m.slice(2))
}

describe('isInCheck', () => {
  it('detecta jaque y su ausencia', () => {
    expect(isInCheck(parseFen('4k3/8/8/8/8/8/8/4RK2 b - - 0 1'))).toBe(true)
    expect(isInCheck(parseFen('4k3/8/8/8/8/8/8/3R1K2 b - - 0 1'))).toBe(false)
  })
  it('sin rey no hay jaque', () => {
    expect(isInCheck(parseFen('8/8/8/8/8/8/8/4R3 b - - 0 1'))).toBe(false)
  })
})

describe('T3.2 legalMoves', () => {
  it('posición inicial: 20', () => {
    expect(legalMoves(initialPosition())).toHaveLength(20)
  })
  it('el rey no puede ir a casillas atacadas', () => {
    // Torre negra en d8 controla la columna d.
    expect(targets('3rk3/8/8/8/8/8/8/4K3 w - - 0 1', 'e1')).toEqual(['e2', 'f1', 'f2'])
  })
  it('una pieza clavada no se puede mover fuera de la línea', () => {
    // Alfil blanco en e2 clavado por la torre de e8.
    expect(targets('4r1k1/8/8/8/8/8/4B3/4K3 w - - 0 1', 'e2')).toEqual([])
    // Torre clavada sí puede moverse a lo largo de la línea (y capturar).
    expect(targets('4r1k1/8/8/8/8/8/4R3/4K3 w - - 0 1', 'e2')).toEqual([
      'e3',
      'e4',
      'e5',
      'e6',
      'e7',
      'e8',
    ])
  })
  it('en jaque solo valen los movimientos que lo evitan', () => {
    // Jaque de la torre de e8: el rey se aparta o la torre de a2 tapa en e2.
    const pos = parseFen('4r1k1/8/8/8/8/8/R7/4K3 w - - 0 1')
    expect(uciList(legalMoves(pos))).toEqual(['a2e2', 'e1d1', 'e1d2', 'e1f1', 'e1f2'])
  })
  it('al paso que dejaría al rey en jaque no es legal', () => {
    // Rey en a5 y torre negra en h5: capturar al paso en d6 abriría la fila 5.
    expect(targets('8/8/8/K2pP2r/8/8/8/7k w - d6 0 1', 'e5')).toEqual(['e6'])
  })
})

describe('T3.2 enroque', () => {
  it('no se puede enrocar estando en jaque', () => {
    expect(targets('4r1k1/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'e1')).not.toContain('g1')
  })
  it('no se puede pasar por una casilla atacada', () => {
    // La torre de f8 ataca f1: no hay O-O, pero O-O-O sí.
    const t = targets('5rk1/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'e1')
    expect(t).not.toContain('g1')
    expect(t).toContain('c1')
  })
  it('en el largo, b1 puede estar atacada (el rey no pasa por ella)', () => {
    expect(targets('1r4k1/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'e1')).toContain('c1')
  })
  it('isLegalMove', () => {
    const pos = initialPosition()
    expect(isLegalMove(pos, fromUci('e2e4'))).toBe(true)
    expect(isLegalMove(pos, fromUci('e2e5'))).toBe(false)
    expect(isLegalMove(pos, fromUci('e7e5'))).toBe(false) // no es su turno
  })
})
