import { describe, expect, it } from 'vitest'
import { toFen } from './fen'
import { currentPosition } from './game'
import { gameFromPgn, pgnHeaders, pgnToSanList } from './pgn'

// Formato real de lichess: cabeceras, reloj y evaluación en comentarios.
const LICHESS = `[Event "Rated Blitz game"]
[Site "https://lichess.org/abcdefgh"]
[White "Alicia"]
[Black "Bruno"]
[Result "1-0"]
[Variant "Standard"]
[ECO "C50"]

1. e4 { [%eval 0.2] [%clk 0:03:00] } 1... e5 { [%clk 0:03:00] } 2. Nf3 Nc6 3. Bc4 Nd4?! { (0.3 → 1.0) Inaccuracy. } (3... Bc5 4. c3) 4. Nxe5?? Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1
`

// Formato real de chess.com: reloj pegado a la llave y «1...» sin espacio.
const CHESSCOM = `[Event "Live Chess"]\r
[Site "Chess.com"]\r
[White "uno"]\r
[Black "dos"]\r
[Result "1/2-1/2"]\r
\r
1. d4 {[%clk 0:09:58.4]} 1... d5 {[%clk 0:09:57.1]} 2. c4 {[%clk 0:09:55]} 2...e6 3. Nc3 1/2-1/2\r
`

describe('pgnHeaders', () => {
  it('lee las cabeceras del principio', () => {
    const h = pgnHeaders(LICHESS)
    expect(h['White']).toBe('Alicia')
    expect(h['Result']).toBe('1-0')
  })

  it('admite saltos de línea de Windows y comillas escapadas', () => {
    expect(pgnHeaders(CHESSCOM)['Site']).toBe('Chess.com')
    expect(pgnHeaders('[Event "El \\"gran\\" torneo"]\n\n1. e4')['Event']).toBe('El "gran" torneo')
  })
})

describe('pgnToSanList', () => {
  it('ignora comentarios, variantes, valoraciones y resultado', () => {
    expect(pgnToSanList(LICHESS)).toEqual([
      'e4',
      'e5',
      'Nf3',
      'Nc6',
      'Bc4',
      'Nd4',
      'Nxe5',
      'Qg5',
      'Nxf7',
      'Qxg2',
      'Rf1',
      'Qxe4+',
      'Be2',
      'Nf3#',
    ])
  })
})

describe('gameFromPgn', () => {
  it('importa una partida de lichess con el cursor al final', () => {
    const { game, headers } = gameFromPgn(LICHESS)
    expect(game.history).toHaveLength(14)
    expect(game.cursor).toBe(14)
    expect(game.history.at(-1)?.san).toBe('Nf3#')
    expect(headers['Black']).toBe('Bruno')
  })

  it('importa una partida de chess.com', () => {
    const { game } = gameFromPgn(CHESSCOM)
    expect(game.history.map((e) => e.san)).toEqual(['d4', 'd5', 'c4', 'e6', 'Nc3'])
  })

  it('admite solo las jugadas, sin cabeceras', () => {
    expect(gameFromPgn('1.e4 c5 2.Nf3').game.history).toHaveLength(3)
  })

  it('empieza desde la posición de la cabecera FEN', () => {
    const fen = '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1'
    const { game } = gameFromPgn(`[SetUp "1"]\n[FEN "${fen}"]\n\n1. e4 Kd7 *`)
    expect(toFen(game.initial)).toBe(fen)
    expect(toFen(currentPosition(game))).toBe('8/3k4/8/8/4P3/8/8/4K3 w - - 1 2')
  })

  it('con varias partidas, se queda con la primera', () => {
    const { game } = gameFromPgn(`${LICHESS}\n\n${CHESSCOM}`)
    expect(game.history).toHaveLength(14)
  })

  it('rechaza otras variantes, jugadas ilegales y texto sin jugadas', () => {
    expect(() => gameFromPgn('[Variant "Chess960"]\n\n1. e4')).toThrow(/Chess960/)
    expect(() => gameFromPgn('1. e4 e5 2. Ke3')).toThrow(/Ke3/)
    expect(() => gameFromPgn('hola')).toThrow(/hola/)
    expect(() => gameFromPgn('')).toThrow(/ninguna jugada/)
  })
})
