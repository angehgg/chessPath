import { describe, expect, it } from 'vitest'
import { parseFen } from './fen'
import { type Game, goTo, newGame, playMove } from './game'
import { capturedPieces, material } from './material'
import { initialPosition } from './position'
import { StandardRules } from './rules'
import { fromUci } from './test-utils'

function playAll(...moves: string[]): Game {
  let g = newGame()
  for (const m of moves) {
    const next = playMove(g, fromUci(m), StandardRules)
    if (next === null) throw new Error(`jugada ilegal en el test: ${m}`)
    g = next
  }
  return g
}

describe('T4.3 material', () => {
  it('posición inicial: 39 cada uno', () => {
    expect(material(initialPosition())).toEqual({ w: 39, b: 39, diff: 0 })
  })
  it('cuenta las promociones', () => {
    expect(material(parseFen('4Q3/8/8/8/8/8/8/k6K b - - 0 1'))).toEqual({ w: 9, b: 0, diff: 9 })
  })
})

describe('T4.3 capturedPieces', () => {
  // 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qxa2 4.Rxa2
  const game = playAll('e2e4', 'd7d5', 'e4d5', 'd8d5', 'b1c3', 'd5a2', 'a1a2')

  it('agrupa por color y ordena por valor', () => {
    const c = capturedPieces(game)
    expect(c.b.map((p) => p.type)).toEqual(['q', 'p'])
    expect(c.w.map((p) => p.type)).toEqual(['p', 'p'])
  })
  it('solo cuenta hasta la posición que se está viendo', () => {
    const c = capturedPieces(goTo(game, 3)) // tras 2.exd5
    expect(c.b.map((p) => p.type)).toEqual(['p'])
    expect(c.w).toEqual([])
  })
})
