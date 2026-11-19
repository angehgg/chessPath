import { describe, expect, it } from 'vitest'
import { buildColumns, countVariants, segmentFrom } from './columns'
import { espanola } from './espanola'
import { buildOpeningTree, type OpeningNode } from './tree'

const tree = buildOpeningTree(espanola)
const node = (id: string) => {
  const n = tree.nodes.get(id)
  if (!n) throw new Error(id)
  return n
}
const BB5 = 'e4 e5 Nf3 Nc6 Bb5'
const titles = (sel: OpeningNode) =>
  buildColumns(tree.root, sel).map((c) => c.items.map((s) => s.title ?? s.end.san))

describe('segmentFrom', () => {
  it('desde el inicio llega hasta la primera bifurcación (3.Bb5)', () => {
    const s = segmentFrom(tree.root)
    expect(s.end.id).toBe(BB5)
    expect(s.title).toBe('Apertura Española')
    expect(s.variants).toBe(espanola.lines.length)
  })
  it('una variante sin más bifurcaciones llega hasta su final', () => {
    const s = segmentFrom(node(`${BB5} Nf6`))
    expect(s.end.children).toHaveLength(0)
    expect(s.title).toBe('Defensa Berlinesa')
    expect(s.variants).toBe(1)
  })
})

describe('buildColumns', () => {
  it('al entrar (3.Bb5): el tramo inicial y las 4 respuestas, sin elegir', () => {
    const cols = buildColumns(tree.root, node(BB5))
    expect(cols).toHaveLength(2)
    expect(cols[0]?.active).toBe(0)
    expect(cols[1]?.after?.id).toBe(BB5)
    expect(cols[1]?.items).toHaveLength(4)
    expect(cols[1]?.active).toBeNull()
  })
  it('en una jugada intermedia ya se ven las opciones siguientes', () => {
    expect(buildColumns(tree.root, node('e4'))).toHaveLength(2)
  })
  it('hasta la Abierta: una columna por bifurcación', () => {
    const sel = node(`${BB5} a6 Ba4 Nf6 O-O Nxe4`)
    const cols = buildColumns(tree.root, sel)
    expect(cols.map((c) => c.active)).toEqual([0, 0, 0, 1])
    expect(titles(sel)[3]).toEqual(['Variante Cerrada', 'Variante Abierta'])
  })
  it('todas las posiciones están en exactamente un tramo', () => {
    const seen: string[] = []
    const visit = (start: OpeningNode) => {
      const s = segmentFrom(start)
      seen.push(...s.nodes.map((n) => n.id))
      s.end.children.forEach(visit)
    }
    visit(tree.root)
    expect(seen.toSorted()).toEqual([...tree.nodes.keys()].toSorted())
  })
  it('cualquier posición elegida aparece en una opción activa', () => {
    const missing = [...tree.nodes.values()].filter((n) => {
      const cols = buildColumns(tree.root, n)
      return !cols.some((c) => c.active !== null && c.items[c.active]?.nodes.includes(n))
    })
    expect(missing).toEqual([])
  })
  it('cuenta variantes', () => {
    expect(countVariants(node(`${BB5} a6`))).toBe(3)
  })
})
