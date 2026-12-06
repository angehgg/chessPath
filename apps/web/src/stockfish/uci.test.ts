import { initialPosition, parseFen } from '@chesspath/engine'
import { describe, expect, it } from 'vitest'
import { moveToUci, pvToSan, uciToMove } from './uci'

describe('uci', () => {
  it('ida y vuelta de una jugada normal', () => {
    const move = uciToMove(initialPosition(), 'e2e4')
    expect(move).not.toBeNull()
    expect(moveToUci(move!)).toBe('e2e4')
  })

  it('rechaza jugadas ilegales o mal escritas', () => {
    expect(uciToMove(initialPosition(), 'e2e5')).toBeNull()
    expect(uciToMove(initialPosition(), 'hola')).toBeNull()
  })

  it('enroque como movimiento del rey', () => {
    const pos = parseFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1')
    expect(uciToMove(pos, 'e1g1')).not.toBeNull()
    expect(uciToMove(pos, 'e1c1')).not.toBeNull()
  })

  it('promoción: elige la pieza indicada', () => {
    const pos = parseFen('7k/4P3/8/8/8/8/8/4K3 w - - 0 1')
    expect(uciToMove(pos, 'e7e8n')?.promotion).toBe('n')
    expect(uciToMove(pos, 'e7e8q')?.promotion).toBe('q')
    expect(uciToMove(pos, 'e7e8')).toBeNull() // UCI siempre indica la pieza
  })

  it('al paso', () => {
    const pos = parseFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2')
    expect(uciToMove(pos, 'e5d6')).not.toBeNull()
  })

  it('pv a SAN, cortando en la primera jugada ilegal', () => {
    expect(pvToSan(initialPosition(), ['e2e4', 'e7e5', 'g1f3'])).toEqual(['e4', 'e5', 'Nf3'])
    expect(pvToSan(initialPosition(), ['e2e4', 'e2e4', 'g1f3'])).toEqual(['e4'])
  })
})
