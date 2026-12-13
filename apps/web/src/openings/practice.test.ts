import { describe, expect, it } from 'vitest'
import { findOpening } from './index'
import {
  bookMoves,
  followBook,
  lineIds,
  passesThrough,
  pickReply,
  unionIds,
  variantColor,
} from './practice'

const tree = findOpening('espanola')!
const line = (name: string) => tree.data.lines.find((l) => l.name === name)!
const cerrada = lineIds(line('Variante Cerrada'))

describe('lineIds', () => {
  it('contiene todas las posiciones de la variante', () => {
    expect(cerrada.has('e4')).toBe(true)
    expect(cerrada.has('e4 e5 Nf3 Nc6 Bb5 a6')).toBe(true)
    expect(cerrada.has('e4 e5 Nf3 Nc6 Bb5 Nf6')).toBe(false) // Berlinesa
  })
})

describe('bookMoves', () => {
  const trunk = tree.nodes.get('e4 e5 Nf3 Nc6 Bb5')!
  it('sin variante elegida, todas las continuaciones', () => {
    expect(bookMoves(trunk, null)).toBe(trunk.children)
  })
  it('con variante, solo la suya', () => {
    expect(bookMoves(trunk, cerrada).map((n) => n.san)).toEqual(['a6'])
  })
})

describe('followBook', () => {
  it('sin jugadas está en la raíz', () => {
    expect(followBook(tree, [])).toEqual({ node: tree.root, offBookAt: null })
  })
  it('sigue las jugadas de la apertura', () => {
    const { node, offBookAt } = followBook(tree, ['e4', 'e5', 'Nf3'])
    expect(node.id).toBe('e4 e5 Nf3')
    expect(offBookAt).toBeNull()
  })
  it('se para en la primera jugada que no es de la apertura', () => {
    const { node, offBookAt } = followBook(tree, ['e4', 'e5', 'Bc4'])
    expect(node.id).toBe('e4 e5')
    expect(offBookAt).toBe(2)
  })
  it('con variante elegida, otra variante cuenta como error', () => {
    const sans = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Bxc6'] // Variante del Cambio
    expect(followBook(tree, sans).offBookAt).toBeNull()
    expect(followBook(tree, sans, cerrada).offBookAt).toBe(6)
  })
})

describe('pickReply', () => {
  it('elige entre las jugadas posibles', () => {
    const { children } = tree.nodes.get('e4 e5 Nf3 Nc6 Bb5')!
    expect(pickReply(children, () => 0)).toBe(children[0])
    expect(pickReply(children, () => 0.999)).toBe(children.at(-1))
  })
  it('sin jugadas no hay respuesta', () => {
    expect(pickReply([])).toBeNull()
  })
})

describe('leyenda de variantes', () => {
  const berlinesa = lineIds(line('Defensa Berlinesa'))
  it('unionIds junta las posiciones de varias variantes', () => {
    const both = unionIds([cerrada, berlinesa])
    expect(both.has('e4 e5 Nf3 Nc6 Bb5 a6')).toBe(true)
    expect(both.has('e4 e5 Nf3 Nc6 Bb5 Nf6')).toBe(true)
    expect(both.has('e4 e5 Nf3 Nc6 Bb5 Bc5')).toBe(false) // Clásica
  })
  it('passesThrough: la posición inicial está en todas', () => {
    expect(passesThrough(berlinesa, '')).toBe(true)
    expect(passesThrough(berlinesa, 'e4 e5 Nf3 Nc6 Bb5 a6')).toBe(false)
  })
  it('cada variante de la Española tiene un color distinto', () => {
    const colors = tree.data.lines.map((_, i) => variantColor(i))
    expect(new Set(colors).size).toBe(colors.length)
  })
})
