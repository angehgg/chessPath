import { describe, expect, it } from 'vitest'
import { espanola } from './espanola'
import { layoutTree } from './layout'
import { buildOpeningTree } from './tree'

describe('layoutTree', () => {
  const tree = buildOpeningTree(espanola)
  const cells = layoutTree(tree.root)
  const col = (id: string) => {
    const c = cells.find((x) => x.node.id === id)
    if (!c) throw new Error(id)
    return c.col
  }

  it('un hueco por nodo, la fila es la media jugada', () => {
    expect(cells).toHaveLength(tree.nodes.size)
    for (const c of cells) expect(c.row).toBe(c.node.ply)
    expect(Math.min(...cells.map((c) => c.col))).toBe(0)
  })
  it('nunca hay dos miniaturas en el mismo hueco', () => {
    const slots = cells.map((c) => `${c.col},${c.row}`)
    expect(new Set(slots).size).toBe(slots.length)
  })
  it('la línea principal (primer hijo) sigue recta', () => {
    const bent = cells.filter((c) => c.node.children[0] && col(c.node.children[0].id) !== c.col)
    expect(bent).toEqual([])
  })
  it('las variantes se abren a ambos lados, pegadas a su origen', () => {
    const o = 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O'
    // Abierta y Cambio, justo al lado del tronco (una a cada lado).
    expect(Math.abs(col(`${o} Nxe4`) - col(o))).toBe(1)
    expect(Math.abs(col('e4 e5 Nf3 Nc6 Bb5 a6 Bxc6') - col('e4 e5 Nf3 Nc6 Bb5 a6'))).toBe(1)
    expect(col(`${o} Nxe4`)).not.toBe(col('e4 e5 Nf3 Nc6 Bb5 a6 Bxc6'))
  })
  it('ninguna columna se queda vacía', () => {
    const used = new Set(cells.map((c) => c.col))
    expect(used.size).toBe(Math.max(...used) + 1)
  })
})
