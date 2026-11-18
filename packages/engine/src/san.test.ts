import { describe, expect, it } from 'vitest'
import { applyMove } from './apply'
import { parseFen, START_FEN } from './fen'
import { moveToSan, sanToMove } from './san'
import { initialPosition } from './position'
import { fromUci, uci } from './test-utils'

function san(fen: string, move: string): string {
  return moveToSan(parseFen(fen), fromUci(move))
}

describe('T4.4 moveToSan', () => {
  it('peones y piezas', () => {
    expect(san(START_FEN, 'e2e4')).toBe('e4')
    expect(san(START_FEN, 'g1f3')).toBe('Nf3')
  })
  it('capturas', () => {
    const fen = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 2'
    expect(san(fen, 'e4d5')).toBe('exd5')
    expect(san('4k3/8/8/3p4/8/8/8/3QK3 w - - 0 1', 'd1d5')).toBe('Qxd5')
  })
  it('al paso', () => {
    expect(san('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', 'e5d6')).toBe('exd6')
  })
  it('enroques', () => {
    expect(san('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'e1g1')).toBe('O-O')
    expect(san('r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1', 'e8c8')).toBe('O-O-O')
  })
  it('promoción, con jaque', () => {
    expect(san('8/4P3/8/8/8/8/8/k6K w - - 0 1', 'e7e8q')).toBe('e8=Q')
    expect(san('k7/4P3/8/8/8/8/8/7K w - - 0 1', 'e7e8r')).toBe('e8=R+')
  })
  it('jaque y mate', () => {
    expect(san('4k3/8/8/8/8/8/8/R3K3 w - - 0 1', 'a1a8')).toBe('Ra8+')
    expect(san('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'a1a8')).toBe('Ra8#')
  })
  it('desambiguación por columna, fila o ambas', () => {
    // Caballos en b1 y f1 pueden ir a d2.
    expect(san('4k3/8/8/8/8/8/8/1N2KN2 w - - 0 1', 'b1d2')).toBe('Nbd2')
    // Torres en a1 y a5 pueden ir a a3.
    expect(san('4k3/8/8/R7/8/8/8/R3K3 w - - 0 1', 'a1a3')).toBe('R1a3')
    // Damas en a1, a3 y c1 pueden ir a b2: hace falta la casilla entera.
    expect(san('4k3/8/8/8/8/Q7/8/Q1Q1K3 w - - 0 1', 'a1b2')).toBe('Qa1b2')
  })
  it('no desambigua con una pieza clavada que no puede moverse', () => {
    // Caballos en c3 y e3 llegan a d5; sin clavada hay que desambiguar...
    expect(san('6k1/8/8/8/8/2N1N3/8/4K3 w - - 0 1', 'c3d5')).toBe('Ncd5')
    // ...pero si la torre de e8 clava el caballo de e3, solo el de c3 puede ir.
    expect(san('4r1k1/8/8/8/8/2N1N3/8/4K3 w - - 0 1', 'c3d5')).toBe('Nd5')
  })
})

describe('T4.4 sanToMove', () => {
  it('lee jugadas normales', () => {
    const pos = initialPosition()
    expect(uci(sanToMove(pos, 'e4') ?? fromUci('a1a1'))).toBe('e2e4')
    expect(uci(sanToMove(pos, 'Nf3') ?? fromUci('a1a1'))).toBe('g1f3')
  })
  it('acepta sufijos y 0-0', () => {
    const pos = parseFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1')
    expect(sanToMove(pos, '0-0')).toEqual(fromUci('e1g1'))
    expect(sanToMove(pos, 'O-O-O!')).toEqual(fromUci('e1c1'))
  })
  it('devuelve null si la jugada no existe', () => {
    expect(sanToMove(initialPosition(), 'e5')).toBeNull()
    expect(sanToMove(initialPosition(), 'Qh5')).toBeNull()
  })
  it('ida y vuelta en todas las jugadas de una partida', () => {
    let pos = initialPosition()
    for (const m of ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7']) {
      const move = fromUci(m)
      expect(sanToMove(pos, moveToSan(pos, move))).toEqual(move)
      pos = applyMove(pos, move)
    }
  })
})
