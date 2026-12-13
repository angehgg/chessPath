import { describe, expect, it } from 'vitest'
import { espanola } from './aperturas/espanola'
import {
  countVariants,
  layoutExpanded,
  layoutFocused,
  lineThrough,
  movesToEnd,
  sideSpan,
  variantNames,
} from './focusTree'
import { buildOpeningTree, type OpeningNode } from './tree'

const tree = buildOpeningTree(espanola)
const node = (id: string) => {
  const n = tree.nodes.get(id)
  if (!n) throw new Error(id)
  return n
}
const BB5 = 'e4 e5 Nf3 Nc6 Bb5'

describe('layoutFocused', () => {
  const cells = layoutFocused(node(BB5))
  const folded = cells.filter((c) => c.folded)

  it('el camino elegido está desplegado en el tronco (columna 0)', () => {
    const trunk = cells.filter((c) => !c.folded)
    expect(trunk.every((c) => c.col === 0)).toBe(true)
    expect(trunk.map((c) => c.node)).toEqual(lineThrough(node(BB5)))
  })
  it('las demás opciones aparecen plegadas a ambos lados', () => {
    const at = (row: number) => folded.filter((c) => c.row === row).map((c) => [c.node.san, c.col])
    expect(at(6)).toEqual([
      ['Nf6', 1],
      ['Bc5', -1],
      ['f5', 2],
    ])
    expect(at(7)).toEqual([['Bxc6', 1]])
  })
  it('nunca hay dos tarjetas en el mismo hueco, elijas lo que elijas', () => {
    const clashes = [...tree.nodes.values()].filter((n) => {
      const slots = layoutFocused(n).map((c) => `${c.col},${c.row}`)
      return new Set(slots).size !== slots.length
    })
    expect(clashes).toEqual([])
  })
  it('cualquier posición se alcanza: está desplegada o dentro de una opción plegada', () => {
    const cells2 = layoutFocused(node(`${BB5} Nf6`))
    const reachable = new Set<string>()
    const all = (n: OpeningNode) => {
      reachable.add(n.id)
      n.children.forEach(all)
    }
    for (const c of cells2) {
      if (c.folded) all(c.node)
      else reachable.add(c.node.id)
    }
    expect(reachable.size).toBe(tree.nodes.size)
  })
  it('las columnas no pasan del margen calculado', () => {
    const span = sideSpan(tree.root)
    expect(span).toEqual({ left: 1, right: 2 })
    for (const n of tree.nodes.values()) {
      for (const c of layoutFocused(n)) {
        expect(c.col).toBeGreaterThanOrEqual(-span.left)
        expect(c.col).toBeLessThanOrEqual(span.right)
      }
    }
  })
})

describe('datos de una opción plegada', () => {
  it('nombres, variantes y jugadas', () => {
    expect(variantNames(node(`${BB5} a6 Ba4`))).toEqual(['Variante Cerrada', 'Variante Abierta'])
    expect(countVariants(node(`${BB5} a6`))).toBe(3)
    expect(movesToEnd(node(`${BB5} Bc5`))).toBe(5)
  })
})

describe('layoutExpanded', () => {
  it('muestra todas las posiciones, cada una una sola vez', () => {
    const cells = layoutExpanded(node(BB5))
    expect(cells.length).toBe(tree.nodes.size)
    expect(new Set(cells.map((c) => c.node.id)).size).toBe(tree.nodes.size)
  })
  it('el camino elegido va en el tronco', () => {
    const trunk = layoutExpanded(node(BB5)).filter((c) => c.col === 0)
    expect(trunk.map((c) => c.node)).toEqual(lineThrough(node(BB5)))
  })
  it('nunca hay dos miniaturas en el mismo hueco, elijas lo que elijas', () => {
    for (const n of tree.nodes.values()) {
      const slots = layoutExpanded(n).map((c) => `${c.col},${c.row}`)
      expect(new Set(slots).size).toBe(slots.length)
    }
  })
})
