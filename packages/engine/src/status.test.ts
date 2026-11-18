import { describe, expect, it } from 'vitest'
import { applyMove } from './apply'
import { parseFen } from './fen'
import { gameStatus } from './status'
import { initialPosition } from './position'
import { fromUci } from './test-utils'

describe('T3.3 gameStatus', () => {
  it('posición inicial: en juego, sin jaque', () => {
    expect(gameStatus(initialPosition())).toEqual({ result: 'ongoing', inCheck: false })
  })
  it('jaque (no mate)', () => {
    expect(gameStatus(parseFen('4k3/8/8/8/8/8/8/4RK2 b - - 0 1'))).toEqual({
      result: 'ongoing',
      inCheck: true,
    })
  })
  it('mate del pastor', () => {
    let pos = initialPosition()
    for (const m of ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7']) {
      pos = applyMove(pos, fromUci(m))
    }
    expect(gameStatus(pos)).toEqual({ result: 'checkmate', inCheck: true })
  })
  it('mate del pasillo', () => {
    expect(gameStatus(parseFen('3R2k1/5ppp/8/8/8/8/8/6K1 b - - 0 1')).result).toBe('checkmate')
  })
  it('ahogado', () => {
    // Rey negro en h8, dama blanca en g6: el negro no tiene movimientos y no está en jaque.
    expect(gameStatus(parseFen('7k/8/6Q1/8/8/8/8/K7 b - - 0 1'))).toEqual({
      result: 'stalemate',
      inCheck: false,
    })
  })
})
