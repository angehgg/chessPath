import { currentPosition, getRules, newGame, playMove, sanToMove } from '@chesspath/engine'
import { describe, expect, it } from 'vitest'
import {
  classify,
  moveAccuracy,
  type PositionEval,
  reviewMoves,
  summarize,
  winPercent,
} from './review'

/** Partida a partir de jugadas en SAN. */
function gameOf(...sans: string[]) {
  const rules = getRules('standard')
  let game = newGame()
  for (const san of sans) game = playMove(game, sanToMove(currentPosition(game), san)!, rules)!
  return game
}

const cp = (value: number, bestMove: string | null = null): PositionEval => ({
  score: { kind: 'cp', value },
  bestMove,
})

describe('winPercent', () => {
  it('igualdad = 50 %', () => {
    expect(winPercent({ kind: 'cp', value: 0 })).toBeCloseTo(50)
  })
  it('es simétrica y crece con la ventaja', () => {
    const plus = winPercent({ kind: 'cp', value: 300 })
    expect(plus).toBeGreaterThan(70)
    expect(plus).toBeLessThan(80)
    expect(winPercent({ kind: 'cp', value: -300 })).toBeCloseTo(100 - plus)
  })
  it('mate: 100 % si lo das, 0 % si te lo dan', () => {
    expect(winPercent({ kind: 'mate', value: 3 })).toBe(100)
    expect(winPercent({ kind: 'mate', value: -2 })).toBe(0)
    expect(winPercent({ kind: 'mate', value: 0 })).toBe(0)
  })
})

describe('moveAccuracy', () => {
  it('sin pérdida, 100; con mucha, cerca de 0', () => {
    expect(moveAccuracy(0)).toBeCloseTo(100, 0)
    expect(moveAccuracy(100)).toBeLessThan(5)
  })
})

describe('classify', () => {
  it('según la pérdida', () => {
    expect(classify(0, true)).toBe('best')
    expect(classify(1, false)).toBe('excellent')
    expect(classify(5, false)).toBe('good')
    expect(classify(15, false)).toBe('inaccuracy')
    expect(classify(25, false)).toBe('mistake')
    expect(classify(45, false)).toBe('blunder')
  })
})

describe('reviewMoves', () => {
  it('teoría, mejor jugada y error grave', () => {
    const game = gameOf('e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#')
    // Evaluaciones (desde el bando al que le toca) de cada posición, de 0 a 7 jugadas.
    const evals: PositionEval[] = [
      cp(30), // inicial
      cp(-30), // tras e4 (mueven negras)
      cp(30), // tras e5
      cp(-10, 'b8c6'), // tras Qh5: Stockfish sugiere Nc6
      cp(20, 'f1c4'), // tras Nc6: Stockfish sugiere Bc4
      { score: { kind: 'cp', value: -100 }, bestMove: 'g7g6' }, // tras Bc4: amenaza Qxf7#
      { score: { kind: 'mate', value: 1 }, bestMove: 'h5f7' }, // tras Nf6??: mate en 1
      { score: null, bestMove: null }, // jaque mate
    ]
    const moves = reviewMoves(game.initial, game.history, evals, 2)
    expect(moves.map((m) => m.category)).toEqual([
      'book', // e4
      'book', // e5
      expect.any(String), // Qh5
      'best', // Nc6 (la de Stockfish)
      'best', // Bc4
      'blunder', // Nf6?? (permite mate)
      'best', // Qxf7#
    ])
    const nf6 = moves[5]!
    expect(nf6.color).toBe('b')
    expect(nf6.best?.san).toBe('g6')
    expect(nf6.loss).toBeGreaterThan(30)

    const black = summarize(moves, 'b')
    expect(black.counts.book).toBe(1)
    expect(black.counts.blunder).toBe(1)
    expect(black.accuracy).not.toBeNull()
  })
})
