import { describe, expect, it } from 'vitest'
import { espanola } from './espanola'
import {
  buildPathItems,
  countVariants,
  leafOf,
  lineThrough,
  optionName,
  type PathItem,
  variantList,
} from './pathView'
import { buildOpeningTree } from './tree'

const tree = buildOpeningTree(espanola)
const node = (id: string) => {
  const n = tree.nodes.get(id)
  if (!n) throw new Error(id)
  return n
}
const BB5 = 'e4 e5 Nf3 Nc6 Bb5'
const NONE = new Set<string>()

/** Resumen legible: 'Bb5' para nodos, '[4]' para tramos plegados. */
function summary(items: PathItem[]): string[] {
  return items.map((item) =>
    item.kind === 'node' ? item.node.san || 'inicio' : `[${item.nodes.length}]`,
  )
}

describe('lineThrough', () => {
  it('va del inicio al final pasando por el nodo', () => {
    const line = lineThrough(node(BB5))
    expect(line[0]?.id).toBe('')
    expect(line.at(-1)?.id).toBe(leafOf(node(BB5)).id)
    expect(line.map((n) => n.san).slice(1, 6)).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'])
  })
  it('desde una variante sigue esa variante', () => {
    const line = lineThrough(node(`${BB5} Nf6`))
    expect(line.at(-1)?.san).toBe('Kxd8')
  })
})

describe('buildPathItems', () => {
  const line = lineThrough(node(BB5)) // la Cerrada, línea principal

  it('pliega los tramos rectos y deja los puntos clave', () => {
    const items = buildPathItems(line, { keep: NONE, expanded: NONE, collapse: true })
    expect(summary(items)).toEqual(['inicio', '[4]', 'Bb5', 'a6', '[2]', 'O-O', 'Be7', '[6]', 'h3'])
  })
  it('en cada bifurcación indica las otras opciones', () => {
    const items = buildPathItems(line, { keep: NONE, expanded: NONE, collapse: true })
    const bb5 = items.find((item) => item.kind === 'node' && item.node.id === BB5)
    expect(bb5?.kind === 'node' && bb5.alternatives.map((a) => a.san)).toEqual(['Nf6', 'Bc5', 'f5'])
  })
  it('un nodo de `keep` siempre se ve (parte el tramo)', () => {
    const items = buildPathItems(line, { keep: new Set(['e4 e5']), expanded: NONE, collapse: true })
    expect(summary(items).slice(0, 4)).toEqual(['inicio', 'e4', 'e5', '[2]'])
  })
  it('un tramo desplegado muestra sus jugadas y se puede volver a plegar', () => {
    const items = buildPathItems(line, { keep: NONE, expanded: new Set(['e4']), collapse: true })
    expect(summary(items).slice(0, 6)).toEqual(['inicio', 'e4', 'e5', 'Nf3', 'Nc6', 'Bb5'])
    expect(items[1]?.kind === 'node' && items[1].foldKey).toBe('e4')
  })
  it('sin plegar se ve toda la línea', () => {
    const items = buildPathItems(line, { keep: NONE, expanded: NONE, collapse: false })
    expect(items).toHaveLength(line.length)
  })
  it('ninguna jugada se pierde: plegadas + visibles = toda la línea', () => {
    for (const n of tree.nodes.values()) {
      const l = lineThrough(n)
      const items = buildPathItems(l, { keep: new Set([n.id]), expanded: NONE, collapse: true })
      const shown = items.flatMap((item) => (item.kind === 'node' ? [item.node] : item.nodes))
      expect(shown).toEqual(l)
    }
  })
})

describe('nombres y variantes', () => {
  it('nombre de una opción alternativa', () => {
    expect(optionName(node(`${BB5} Nf6`))).toBe('Defensa Berlinesa')
    expect(optionName(node(`${BB5} a6`))).toBe('Defensa Morphy')
    expect(optionName(node(`${BB5} a6 Bxc6`))).toBe('Variante del Cambio')
  })
  it('número de variantes que salen de un nodo', () => {
    expect(countVariants(node(`${BB5} a6`))).toBe(3)
    expect(countVariants(tree.root)).toBe(espanola.lines.length)
  })
  it('lista de variantes en el orden de los datos, todas presentes', () => {
    expect(variantList(tree).map((v) => v.name)).toEqual(espanola.lines.map((l) => l.name))
  })
})
