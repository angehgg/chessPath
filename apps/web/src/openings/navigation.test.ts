import { describe, expect, it } from 'vitest'
import { espanola } from './aperturas/espanola'
import { layoutExpanded } from './focusTree'
import { isOnPathTo, lineEnd, neighborAlternative, nextMove, nextTrail } from './navigation'
import { buildOpeningTree, type OpeningNode } from './tree'

const tree = buildOpeningTree(espanola)
const node = (id: string) => {
  const n = tree.nodes.get(id)
  if (!n) throw new Error(id)
  return n
}
const BB5 = 'e4 e5 Nf3 Nc6 Bb5'
const columns = new Map(layoutExpanded(tree.root).map((c) => [c.node.id, c.col]))
const columnOf = (n: OpeningNode) => columns.get(n.id) ?? 0

describe('navegación', () => {
  it('isOnPathTo', () => {
    expect(isOnPathTo(node('e4'), node(BB5))).toBe(true)
    expect(isOnPathTo(node(BB5), node(BB5))).toBe(true)
    expect(isOnPathTo(node(BB5), node('e4'))).toBe(false)
  })

  it('sin rastro, la siguiente es la principal', () => {
    expect(nextMove(node(BB5), node(BB5))).toBe(node(BB5).children[0])
    expect(nextMove(lineEnd(tree.root, tree.root), tree.root)).toBeNull()
  })

  it('al subir y volver a bajar se sigue por donde venías', () => {
    const deep = node(`${BB5} Nf6`)
    const trail = nextTrail(deep, node(BB5)) // subo a Bb5: el rastro se conserva
    expect(trail).toBe(deep)
    expect(nextMove(node(BB5), trail)).toBe(deep)
    expect(lineEnd(node('e4'), trail)).toBe(lineEnd(deep, deep))
  })

  it('elegir otra rama cambia el rastro', () => {
    const other = node(`${BB5} Bc5`)
    expect(nextTrail(node(`${BB5} Nf6`), other)).toBe(other)
  })

  it('izquierda/derecha recorre las alternativas en el orden de pantalla', () => {
    const alternatives = [...node(BB5).children].sort((a, b) => columnOf(a) - columnOf(b))
    for (let i = 0; i < alternatives.length; i++) {
      expect(neighborAlternative(alternatives[i], 1, columnOf)).toBe(alternatives[i + 1] ?? null)
      expect(neighborAlternative(alternatives[i], -1, columnOf)).toBe(alternatives[i - 1] ?? null)
    }
    expect(neighborAlternative(tree.root, 1, columnOf)).toBeNull()
  })
})
