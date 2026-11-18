import { describe, expect, it } from 'vitest'
import { parseFen, START_FEN, toFen } from './fen'
import { initialPosition } from './position'
import { FreeRules, getRules, StandardRules } from './rules'
import { fromUci, sq } from './test-utils'

describe('T4.1 StandardRules', () => {
  it('delega en el motor', () => {
    const pos = initialPosition()
    expect(StandardRules.movesFrom(pos, sq('g1'))).toHaveLength(2)
    expect(StandardRules.isLegal(pos, fromUci('e2e4'))).toBe(true)
    expect(StandardRules.isLegal(pos, fromUci('e2e5'))).toBe(false)
    expect(StandardRules.status(pos).result).toBe('ongoing')
  })
})

describe('T4.1 FreeRules', () => {
  it('cualquier pieza puede ir a cualquier otra casilla, sea o no su turno', () => {
    const pos = initialPosition()
    expect(FreeRules.movesFrom(pos, sq('e7'))).toHaveLength(63)
    expect(FreeRules.movesFrom(pos, sq('e4'))).toEqual([]) // casilla vacía
    expect(FreeRules.isLegal(pos, fromUci('e7e2'))).toBe(true)
    expect(FreeRules.isLegal(pos, fromUci('e4e5'))).toBe(false)
    expect(FreeRules.isLegal(pos, fromUci('e2e2'))).toBe(false)
  })
  it('mueve, captura lo que haya y pasa el turno al rival de la pieza movida', () => {
    const next = FreeRules.apply(initialPosition(), fromUci('d8d2')) // dama negra se come d2
    expect(toFen(next)).toBe('rnb1kbnr/pppppppp/8/8/8/8/PPPqPPPP/RNBQKBNR w KQkq - 0 2')
  })
  it('sin enroque automático: el rey se mueve solo y pierde los derechos', () => {
    const next = FreeRules.apply(parseFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'), fromUci('e1g1'))
    expect(toFen(next)).toBe('r3k2r/8/8/8/8/8/8/R5KR b kq - 1 1')
  })
  it('volver a las reglas normales continúa desde la posición actual', () => {
    const afterFree = FreeRules.apply(parseFen(START_FEN), fromUci('e2e4'))
    // Ahora le toca a las negras con reglas normales.
    expect(StandardRules.isLegal(afterFree, fromUci('e7e5'))).toBe(true)
    expect(StandardRules.isLegal(afterFree, fromUci('d2d4'))).toBe(false)
  })
  it('las reglas normales no fallan en posiciones raras del modo libre (sin rey)', () => {
    const noKing = parseFen('8/8/8/8/8/8/8/R7 w - - 0 1')
    expect(StandardRules.movesFrom(noKing, sq('a1'))).toHaveLength(14)
    expect(StandardRules.status(noKing)).toEqual({ result: 'ongoing', inCheck: false })
  })
  it('getRules', () => {
    expect(getRules('standard')).toBe(StandardRules)
    expect(getRules('free')).toBe(FreeRules)
  })
})
