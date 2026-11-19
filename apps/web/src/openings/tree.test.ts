import { describe, expect, it } from 'vitest'
import { espanola } from './espanola'
import { OPENINGS } from './index'
import { buildOpeningTree, moveLabel, nearestName, pathText } from './tree'

describe('aperturas', () => {
  it('todas las jugadas de todas las aperturas son legales y las notas existen', () => {
    // buildOpeningTree lanza un Error con la línea y la jugada si algo está mal.
    for (const opening of OPENINGS) expect(opening.nodes.size).toBeGreaterThan(1)
  })
  it('detecta jugadas ilegales', () => {
    const bad = { ...espanola, lines: [{ name: 'Mal', moves: 'e4 e5 Nf3 Nc6 Bb6' }], notes: {} }
    expect(() => buildOpeningTree(bad)).toThrow(/ilegal 'Bb6'/)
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
  it('etiquetas, texto y nombre más cercano', () => {
    const a6 = node('e4 e5 Nf3 Nc6 Bb5 a6')
    expect(moveLabel(a6)).toBe('3…a6')
    expect(moveLabel(node('e4 e5 Nf3 Nc6 Bb5'))).toBe('3.Bb5')
    expect(pathText(a6)).toBe('1.e4 e5 2.Nf3 Nc6 3.Bb5 a6')
    expect(nearestName(node('e4 e5 Nf3 Nc6 Bb5 a6 Ba4'))).toBe('Defensa Morphy')
  })
})
