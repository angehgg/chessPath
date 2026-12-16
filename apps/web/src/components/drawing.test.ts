import { type Square, squareFromName } from '@chesspath/engine'
import { describe, expect, it } from 'vitest'
import { colorFromModifiers, EMPTY_DRAWING, isEmpty, toggleShape } from './drawing'

const sq = (name: string) => squareFromName(name) as Square
const keys = (k: Partial<Record<'shiftKey' | 'altKey' | 'ctrlKey' | 'metaKey', boolean>>) => ({
  shiftKey: false,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  ...k,
})

describe('colorFromModifiers', () => {
  it('elige el color según las teclas', () => {
    expect(colorFromModifiers(keys({}))).toBe('green')
    expect(colorFromModifiers(keys({ shiftKey: true }))).toBe('red')
    expect(colorFromModifiers(keys({ altKey: true }))).toBe('blue')
    expect(colorFromModifiers(keys({ ctrlKey: true }))).toBe('blue')
    expect(colorFromModifiers(keys({ shiftKey: true, altKey: true }))).toBe('yellow')
  })
})

describe('toggleShape', () => {
  it('añade una flecha y la quita al repetirla', () => {
    const one = toggleShape(EMPTY_DRAWING, sq('e2'), sq('e4'), 'green')
    expect(one.arrows).toEqual([{ from: sq('e2'), to: sq('e4'), color: 'green' }])
    expect(isEmpty(toggleShape(one, sq('e2'), sq('e4'), 'green'))).toBe(true)
  })

  it('cambia el color si se repite con otro', () => {
    const one = toggleShape(EMPTY_DRAWING, sq('e2'), sq('e4'), 'green')
    const red = toggleShape(one, sq('e2'), sq('e4'), 'red')
    expect(red.arrows).toEqual([{ from: sq('e2'), to: sq('e4'), color: 'red' }])
  })

  it('la flecha contraria es otra flecha', () => {
    const one = toggleShape(EMPTY_DRAWING, sq('e2'), sq('e4'), 'green')
    expect(toggleShape(one, sq('e4'), sq('e2'), 'green').arrows).toHaveLength(2)
  })

  it('misma casilla de origen y destino = círculo', () => {
    const c = toggleShape(EMPTY_DRAWING, sq('d5'), sq('d5'), 'blue')
    expect(c).toEqual({ arrows: [], circles: [{ square: sq('d5'), color: 'blue' }] })
    expect(isEmpty(toggleShape(c, sq('d5'), sq('d5'), 'blue'))).toBe(true)
  })
})
