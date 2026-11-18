import { describe, expect, it } from 'vitest'
import { applyMove, capturedPiece } from './apply'
import { parseFen, START_FEN, toFen } from './fen'
import { initialPosition } from './position'
import { fromUci } from './test-utils'

/** Aplica una secuencia de jugadas UCI a una FEN y devuelve la FEN resultante. */
function play(fen: string, ...moves: string[]): string {
  let pos = parseFen(fen)
  for (const m of moves) pos = applyMove(pos, fromUci(m))
  return toFen(pos)
}

describe('applyMove', () => {
  it('es inmutable: no modifica la posición original', () => {
    const pos = initialPosition()
    const before = toFen(pos)
    applyMove(pos, fromUci('e2e4'))
    expect(toFen(pos)).toBe(before)
  })
  it('1.e4: mueve el peón, marca al paso y cambia el turno', () => {
    expect(play(START_FEN, 'e2e4')).toBe(
      'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
    )
  })
  it('1.e4 e5 2.Nf3: contadores de jugadas', () => {
    expect(play(START_FEN, 'e2e4', 'e7e5', 'g1f3')).toBe(
      'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',
    )
  })
  it('captura: pone a 0 el contador de medias jugadas', () => {
    const fen = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2'
    expect(capturedPiece(parseFen(fen), fromUci('e4d5'))).toEqual({ color: 'b', type: 'p' })
    expect(play(fen, 'e4d5')).toBe('rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2')
  })
  it('captura al paso: retira el peón que está al lado', () => {
    const fen = 'rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3'
    expect(capturedPiece(parseFen(fen), fromUci('e5f6'))).toEqual({ color: 'b', type: 'p' })
    expect(play(fen, 'e5f6')).toBe('rnbqkbnr/ppp1p1pp/5P2/3p4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 3')
  })
  it('enroque corto blanco: mueve también la torre y pierde ambos derechos', () => {
    expect(play('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'e1g1')).toBe(
      'r3k2r/8/8/8/8/8/8/R4RK1 b kq - 1 1',
    )
  })
  it('enroque largo negro', () => {
    expect(play('r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1', 'e8c8')).toBe(
      '2kr3r/8/8/8/8/8/8/R3K2R w KQ - 1 2',
    )
  })
  it('mover una torre quita el derecho de ese lado', () => {
    expect(play('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'h1h2')).toBe(
      'r3k2r/8/8/8/8/8/7R/R3K3 b Qkq - 1 1',
    )
  })
  it('capturar una torre en su esquina quita el derecho al rival', () => {
    expect(play('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'a1a8')).toBe(
      'R3k2r/8/8/8/8/8/8/4K2R b Kk - 0 1',
    )
  })
  it('promoción', () => {
    expect(play('8/4P3/8/8/8/8/8/4k2K w - - 0 1', 'e7e8n')).toBe('4N3/8/8/8/8/8/8/4k2K b - - 0 1')
  })
})
