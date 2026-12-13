import { currentPosition, toFen } from '@chesspath/engine'
import { describe, expect, it } from 'vitest'
import { espanola } from './aperturas/espanola'
import { gameFromNode } from './toGame'
import { buildOpeningTree } from './tree'

describe('gameFromNode', () => {
  const tree = buildOpeningTree(espanola)

  it('la raíz es una partida vacía', () => {
    expect(gameFromNode(tree.root).history).toHaveLength(0)
  })
  it('reproduce todas las jugadas hasta el nodo y queda al final', () => {
    const node = tree.nodes.get('e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6')!
    const game = gameFromNode(node)
    expect(game.history.map((h) => h.san)).toEqual(node.id.split(' '))
    expect(game.cursor).toBe(game.history.length)
    expect(toFen(currentPosition(game))).toBe(toFen(node.position))
  })
})
