import { describe, expect, it } from 'vitest'
import {
  fileOf,
  isValidSquare,
  makeSquare,
  offsetSquare,
  rankOf,
  squareFromName,
  squareName,
} from './square'

describe('fileOf / rankOf', () => {
  it('a1 es la columna 0, fila 0', () => {
    expect(fileOf(0)).toBe(0)
    expect(rankOf(0)).toBe(0)
  })
  it('e4 (28) es la columna 4, fila 3', () => {
    expect(fileOf(28)).toBe(4)
    expect(rankOf(28)).toBe(3)
  })
  it('h8 (63) es la columna 7, fila 7', () => {
    expect(fileOf(63)).toBe(7)
    expect(rankOf(63)).toBe(7)
  })
})

describe('makeSquare', () => {
  it('construye índices', () => {
    expect(makeSquare(0, 0)).toBe(0)
    expect(makeSquare(4, 3)).toBe(28)
    expect(makeSquare(7, 7)).toBe(63)
  })
  it('es la inversa de fileOf/rankOf en las 64 casillas', () => {
    for (let sq = 0; sq < 64; sq++) {
      expect(makeSquare(fileOf(sq), rankOf(sq))).toBe(sq)
    }
  })
})

describe('isValidSquare', () => {
  it('acepta 0..63', () => {
    expect(isValidSquare(0)).toBe(true)
    expect(isValidSquare(63)).toBe(true)
  })
  it('rechaza fuera de rango y no enteros', () => {
    expect(isValidSquare(-1)).toBe(false)
    expect(isValidSquare(64)).toBe(false)
    expect(isValidSquare(1.5)).toBe(false)
  })
})

describe('squareName / squareFromName', () => {
  it('nombra casillas', () => {
    expect(squareName(0)).toBe('a1')
    expect(squareName(28)).toBe('e4')
    expect(squareName(63)).toBe('h8')
  })
  it('lee nombres', () => {
    expect(squareFromName('a1')).toBe(0)
    expect(squareFromName('e4')).toBe(28)
    expect(squareFromName('h8')).toBe(63)
  })
  it('ida y vuelta en las 64 casillas', () => {
    for (let sq = 0; sq < 64; sq++) {
      expect(squareFromName(squareName(sq))).toBe(sq)
    }
  })
  it('devuelve null con nombres inválidos', () => {
    for (const bad of ['', 'e', 'e44', 'i1', 'a0', 'a9', 'E4', '4e']) {
      expect(squareFromName(bad)).toBeNull()
    }
  })
})

describe('offsetSquare', () => {
  it('desplaza dentro del tablero', () => {
    expect(offsetSquare(28, 1, 2)).toBe(45) // e4 → f6
    expect(offsetSquare(0, 7, 7)).toBe(63) // a1 → h8
  })
  it('devuelve null al salirse (sin dar la vuelta por los bordes)', () => {
    expect(offsetSquare(7, 1, 0)).toBeNull() // h1 → ¿i1?
    expect(offsetSquare(8, -1, 0)).toBeNull() // a2 → no es h1
    expect(offsetSquare(60, 0, 1)).toBeNull() // e8 → ¿e9?
  })
})
