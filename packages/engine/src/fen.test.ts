import { describe, expect, it } from 'vitest'
import { parseFen, START_FEN, toFen } from './fen'
import { initialPosition, pieceAt } from './position'

describe('parseFen', () => {
  it('la FEN inicial equivale a initialPosition()', () => {
    expect(parseFen(START_FEN)).toEqual(initialPosition())
  })
  it('lee turno, enroques, al paso y contadores', () => {
    const pos = parseFen('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w Kq e6 0 2')
    expect(pos.turn).toBe('w')
    expect(pos.castling).toEqual({
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: true,
    })
    expect(pos.enPassant).toBe(44) // e6
    expect(pos.halfmoveClock).toBe(0)
    expect(pos.fullmoveNumber).toBe(2)
    expect(pieceAt(pos, 28)).toEqual({ color: 'w', type: 'p' }) // e4
    expect(pieceAt(pos, 36)).toEqual({ color: 'b', type: 'p' }) // e5
  })
  it('lanza error con FEN inválidas', () => {
    const bad = [
      '', // vacía
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP w KQkq - 0 1', // 7 filas
      'rnbqkbnr/pppppppp/9/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', // fila de 9
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNX w KQkq - 0 1', // pieza 'X'
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR x KQkq - 0 1', // turno 'x'
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq z9 0 1', // al paso raro
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - a 1', // contador no numérico
    ]
    for (const fen of bad) {
      // Debe lanzar un error, pero no el 'TODO' del esqueleto (^(?!TODO) = "no empieza por TODO").
      expect(() => parseFen(fen)).toThrow(/^(?!TODO)/)
    }
  })
})

describe('toFen', () => {
  it('serializa la posición inicial', () => {
    expect(toFen(initialPosition())).toBe(START_FEN)
  })
  it('ida y vuelta: toFen(parseFen(f)) === f', () => {
    const fens = [
      START_FEN,
      'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w Kq e6 0 2',
      'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', // "kiwipete"
      '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',
      '4k3/8/8/8/8/8/8/4K3 b - - 12 57',
    ]
    for (const fen of fens) {
      expect(toFen(parseFen(fen))).toBe(fen)
    }
  })
})
