import { applyMove, initialPosition, sanToMove, squareFromName } from '@chesspath/engine'
import { describe, expect, it } from 'vitest'
import { pieceMoves } from './boardAnimation'

/** Juega una lista de jugadas en SAN desde la posición inicial. */
function play(...sans: string[]) {
  let pos = initialPosition()
  for (const san of sans) pos = applyMove(pos, sanToMove(pos, san)!)
  return pos
}

const sq = (name: string) => squareFromName(name)!

describe('pieceMoves', () => {
  it('detecta una jugada normal', () => {
    expect(pieceMoves(initialPosition(), play('e4'))).toEqual(new Map([[sq('e4'), sq('e2')]]))
  })
  it('al rebobinar, la pieza vuelve', () => {
    expect(pieceMoves(play('e4'), initialPosition())).toEqual(new Map([[sq('e2'), sq('e4')]]))
  })
  it('una captura: solo se mueve la pieza que captura', () => {
    const before = play('e4', 'd5')
    expect(pieceMoves(before, play('e4', 'd5', 'exd5'))).toEqual(new Map([[sq('d5'), sq('e4')]]))
  })
  it('el enroque mueve rey y torre', () => {
    const before = play('e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5')
    const after = play('e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'O-O')
    expect(pieceMoves(before, after)).toEqual(
      new Map([
        [sq('f1'), sq('h1')],
        [sq('g1'), sq('e1')],
      ]),
    )
  })
  it('sin cambios no hay nada que animar', () => {
    expect(pieceMoves(initialPosition(), initialPosition()).size).toBe(0)
  })
})
