import { describe, expect, it } from 'vitest'
import { START_FEN, toFen } from './fen'
import {
  canGoBack,
  canGoForward,
  currentPosition,
  type Game,
  goBack,
  goForward,
  goTo,
  goToEnd,
  goToStart,
  lastEntry,
  newGame,
  playMove,
} from './game'
import { FreeRules, StandardRules } from './rules'
import { fromUci } from './test-utils'

function playAll(game: Game, ...moves: string[]): Game {
  let g = game
  for (const m of moves) {
    const next = playMove(g, fromUci(m), StandardRules)
    if (next === null) throw new Error(`jugada ilegal en el test: ${m}`)
    g = next
  }
  return g
}

describe('T4.2 Game', () => {
  it('partida nueva: posición inicial y sin historial', () => {
    const g = newGame()
    expect(toFen(currentPosition(g))).toBe(START_FEN)
    expect(g.history).toHaveLength(0)
    expect(canGoBack(g)).toBe(false)
    expect(canGoForward(g)).toBe(false)
    expect(lastEntry(g)).toBeNull()
  })
  it('jugar añade al historial y avanza el cursor', () => {
    const g = playAll(newGame(), 'e2e4', 'e7e5')
    expect(g.history).toHaveLength(2)
    expect(g.cursor).toBe(2)
    expect(lastEntry(g)?.move).toEqual(fromUci('e7e5'))
  })
  it('una jugada ilegal devuelve null y no cambia nada', () => {
    const g = newGame()
    expect(playMove(g, fromUci('e2e5'), StandardRules)).toBeNull()
    expect(g.history).toHaveLength(0)
  })
  it('navegación: atrás, adelante, inicio y final', () => {
    const g = playAll(newGame(), 'e2e4', 'e7e5', 'g1f3')
    const start = goToStart(g)
    expect(toFen(currentPosition(start))).toBe(START_FEN)
    expect(canGoBack(start)).toBe(false)
    expect(goForward(start).cursor).toBe(1)
    expect(goBack(g).cursor).toBe(2)
    expect(goToEnd(start).cursor).toBe(3)
    expect(goTo(g, 99).cursor).toBe(3)
    expect(goTo(g, -5).cursor).toBe(0)
  })
  it('navegar no pierde el historial', () => {
    const g = goToStart(playAll(newGame(), 'e2e4', 'e7e5'))
    expect(g.history).toHaveLength(2)
    expect(canGoForward(g)).toBe(true)
  })
  it('jugar estando rebobinado trunca las jugadas posteriores', () => {
    const g = playAll(newGame(), 'e2e4', 'e7e5', 'g1f3')
    const rewound = goTo(g, 1) // después de 1.e4
    const branched = playAll(rewound, 'c7c5')
    expect(branched.history).toHaveLength(2)
    expect(branched.history.map((e) => e.move)).toEqual([fromUci('e2e4'), fromUci('c7c5')])
  })
  it('guarda las capturas y con qué reglas se jugó', () => {
    let g = playAll(newGame(), 'e2e4', 'd7d5', 'e4d5')
    expect(lastEntry(g)?.captured).toEqual({ color: 'b', type: 'p' })
    expect(lastEntry(g)?.rules).toBe('standard')
    const free = playMove(g, fromUci('d1d8'), FreeRules)
    expect(free).not.toBeNull()
    g = free ?? g
    expect(lastEntry(g)?.rules).toBe('free')
    expect(lastEntry(g)?.captured).toEqual({ color: 'b', type: 'q' })
  })
  it('guarda la notación de cada jugada', () => {
    const g = playAll(newGame(), 'e2e4', 'e7e5', 'g1f3')
    expect(g.history.map((e) => e.san)).toEqual(['e4', 'e5', 'Nf3'])
    const free = playMove(g, fromUci('d8d2'), FreeRules)
    expect(free?.history.at(-1)?.san).toBe('Qd8xd2')
  })
  it('es inmutable: la partida anterior no cambia', () => {
    const g1 = playAll(newGame(), 'e2e4')
    const g2 = playAll(g1, 'e7e5')
    expect(g1.history).toHaveLength(1)
    expect(g2.history).toHaveLength(2)
  })
})
