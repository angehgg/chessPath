import { describe, expect, it } from 'vitest'
import { espanola } from './aperturas/espanola'
import { CATEGORIES, groupByFirstMove, OPENINGS, openingsOf, signatureNode } from './index'
import { buildOpeningTree, moveLabel, nearestName, pathText } from './tree'

describe('aperturas', () => {
  it('todas las jugadas de todas las aperturas son legales y las notas existen', () => {
    // buildOpeningTree lanza un Error con la línea y la jugada si algo está mal.
    for (const opening of OPENINGS) expect(opening.nodes.size).toBeGreaterThan(1)
  })
  it('cada apertura tiene una posición característica (la miniatura del menú)', () => {
    const without = OPENINGS.filter((o) => signatureNode(o) === undefined).map((o) => o.data.id)
    expect(without).toEqual([])
  })
  it('la lista se agrupa por primera jugada sin perder ninguna apertura', () => {
    for (const category of CATEGORIES) {
      const groups = groupByFirstMove(category)
      expect(groups.flatMap((g) => g.openings)).toHaveLength(openingsOf(category).length)
      expect(groups[0]?.title).toMatch(/1\.e4$/)
    }
    const espanolaGroup = groupByFirstMove(CATEGORIES[0]!).find((g) =>
      g.openings.some((o) => o.data.id === 'espanola'),
    )
    expect(espanolaGroup?.title).toBe('Con 1.e4')
  })
  it('los ids son únicos', () => {
    const ids = OPENINGS.map((o) => o.data.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('ninguna variante acaba en mitad de otra', () => {
    // Si no, el aviso de «fin de la variante» saldría a medio camino de la otra.
    for (const opening of OPENINGS) {
      const inner = [...opening.nodes.values()]
        .filter((n) => n.endOfLine !== undefined && n.children.length > 0)
        .map((n) => `${opening.data.id}: ${n.endOfLine?.name}`)
      expect(inner).toEqual([])
    }
  })
  it('detecta jugadas ilegales', () => {
    const bad = { ...espanola, lines: [{ name: 'Mal', moves: 'e4 e5 Nf3 Nc6 Bb6' }], notes: {} }
    expect(() => buildOpeningTree(bad)).toThrow(/ilegal 'Bb6'/)
  })
  it('cada variante tiene un plan para cuando se acaba la teoría', () => {
    for (const opening of OPENINGS) {
      const withoutPlan = opening.data.lines.filter((l) => !l.plan).map((l) => l.name)
      expect(withoutPlan).toEqual([])
    }
  })
  it('detecta dos variantes que acaban en la misma posición', () => {
    const line = { name: 'A', moves: 'e4 e5' }
    const bad = { ...espanola, lines: [line, { ...line, name: 'B' }], notes: {} }
    expect(() => buildOpeningTree(bad)).toThrow(/'B' acaba igual que 'A'/)
  })
  it('detecta notas que no corresponden a ninguna línea', () => {
    const bad = { ...espanola, notes: { 'e4 c5': { comment: 'Siciliana' } } }
    expect(() => buildOpeningTree(bad)).toThrow(/e4 c5/)
  })
})

describe('árbol de la Española', () => {
  const tree = buildOpeningTree(espanola)
  const node = (id: string) => {
    const n = tree.nodes.get(id)
    if (!n) throw new Error(id)
    return n
  }

  it('las líneas comparten tronco', () => {
    expect(tree.root.children).toHaveLength(1) // todas empiezan con 1.e4
    const bb5 = node('e4 e5 Nf3 Nc6 Bb5')
    expect(bb5.children.map((c) => c.san)).toEqual(['a6', 'Nf6', 'Bc5', 'f5'])
  })
  it('el nombre de la variante va donde se separa', () => {
    expect(node('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7').lineName).toBe('Variante Cerrada')
    expect(node('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4').lineName).toBe('Variante Abierta')
    expect(node('e4 e5 Nf3 Nc6 Bb5 a6 Bxc6').lineName).toBe('Variante del Cambio')
  })
  it('el final de cada variante sabe cuál es y su plan', () => {
    const end = node('e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6')
    expect(end.children).toHaveLength(0)
    expect(end.endOfLine?.name).toBe('Variante del Cambio')
    expect(end.endOfLine?.plan).toMatch(/\w/)
    expect(node('e4 e5 Nf3 Nc6 Bb5').endOfLine).toBeUndefined()
  })
  it('etiquetas, texto y nombre más cercano', () => {
    const a6 = node('e4 e5 Nf3 Nc6 Bb5 a6')
    expect(moveLabel(a6)).toBe('3…a6')
    expect(moveLabel(node('e4 e5 Nf3 Nc6 Bb5'))).toBe('3.Bb5')
    expect(pathText(a6)).toBe('1.e4 e5 2.Nf3 Nc6 3.Bb5 a6')
    expect(nearestName(node('e4 e5 Nf3 Nc6 Bb5 a6 Ba4'))).toBe('Defensa Morphy')
  })
})
