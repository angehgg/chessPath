import { describe, expect, it } from 'vitest'
import { espanola } from './espanola'
import { layoutTree } from './layout'
import { buildOpeningTree } from './tree'

describe('layoutTree', () => {
  const tree = buildOpeningTree(espanola)
  const cells = layoutTree(tree.root)
  const cell = (id: string) => cells.find((c) => c.node.id === id)

  it('un hueco por nodo, la fila es la media jugada', () => {
    expect(cells).toHaveLength(tree.nodes.size)
    for (const c of cells) expect(c.row).toBe(c.node.ply)
  })
  it('la línea principal baja recta por la columna 0', () => {
    expect(cell('')?.col).toBe(0)
    expect(cell('e4 e5 Nf3 Nc6 Bb5')?.col).toBe(0)
  })
  it('una columna por variante y sin dos nodos en el mismo hueco', () => {
    expect(new Set(cells.map((c) => c.col)).size).toBe(espanola.lines.length)
    const slots = cells.map((c) => `${c.col},${c.row}`)
    expect(new Set(slots).size).toBe(slots.length)
  })
  it('las variantes se abren hacia la derecha en orden', () => {
    const bb5 = tree.nodes.get('e4 e5 Nf3 Nc6 Bb5')
    const cols = bb5?.children.map((c) => cell(c.id)?.col) ?? []
    expect(cols).toEqual([...cols].sort((a = 0, b = 0) => a - b))
    expect(cols[0]).toBe(0)
  })
})
