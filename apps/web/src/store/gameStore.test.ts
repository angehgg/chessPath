import { currentPosition, squareFromName, toFen } from '@chesspath/engine'
import { beforeEach, describe, expect, it } from 'vitest'
import { initialState, useGameStore } from './gameStore'

function sq(name: string) {
  const s = squareFromName(name)
  if (s === null) throw new Error(name)
  return s
}
const click = (name: string) => useGameStore.getState().clickSquare(sq(name))
const state = () => useGameStore.getState()
const fen = () => toFen(currentPosition(state().game))

beforeEach(() => useGameStore.setState(initialState))

describe('T5.2 store', () => {
  it('empieza con la posición inicial', () => {
    expect(fen()).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
    expect(state().rulesId).toBe('standard')
  })
  it('flip, navegación y nueva partida', () => {
    state().flip()
    expect(state().flipped).toBe(true)
    click('e2')
    click('e4')
    state().goBack()
    expect(state().game.cursor).toBe(0)
    state().goForward()
    expect(state().game.cursor).toBe(1)
    state().newGame()
    expect(state().game.history).toHaveLength(0)
  })
})

describe('T5.3 clic-clic', () => {
  it('seleccionar y mover', () => {
    click('e2')
    expect(state().selected).toBe(sq('e2'))
    click('e4')
    expect(state().selected).toBeNull()
    expect(state().game.history.at(-1)?.san).toBe('e4')
  })
  it('no se seleccionan piezas rivales ni casillas vacías', () => {
    click('e7')
    expect(state().selected).toBeNull()
    click('e4')
    expect(state().selected).toBeNull()
  })
  it('clic en la misma casilla deselecciona; en otra pieza propia cambia la selección', () => {
    click('e2')
    click('e2')
    expect(state().selected).toBeNull()
    click('e2')
    click('g1')
    expect(state().selected).toBe(sq('g1'))
  })
  it('un destino ilegal deselecciona sin mover', () => {
    click('e2')
    click('e5')
    expect(state().selected).toBeNull()
    expect(state().game.history).toHaveLength(0)
  })
  it('en modo libre se puede mover cualquier pieza a cualquier casilla', () => {
    state().setRules('free')
    click('d8')
    click('d2')
    expect(state().game.history.at(-1)?.san).toBe('Qd8xd2')
  })
})
