import { describe, expect, it } from 'vitest'
import { arrowPoints, isKnightJump } from './arrowShape'

describe('isKnightJump', () => {
  it('reconoce los saltos de caballo', () => {
    expect(isKnightJump([1.5, 7.5], [2.5, 5.5])).toBe(true) // b1 → c3 (blancas abajo)
    expect(isKnightJump([1.5, 7.5], [3.5, 6.5])).toBe(true) // b1 → d2
    expect(isKnightJump([4.5, 6.5], [4.5, 4.5])).toBe(false) // e2 → e4
    expect(isKnightJump([0.5, 7.5], [2.5, 5.5])).toBe(false) // diagonal
  })
})

describe('arrowPoints', () => {
  it('una flecha recta tiene 7 vértices', () => {
    expect(arrowPoints([4.5, 6.5], [4.5, 4.5])).toHaveLength(7)
  })
  it('la de caballo es una L de 9 vértices que acaba cerca del destino', () => {
    const points = arrowPoints([6.5, 7.5], [5.5, 5.5]) // g1 → f3
    expect(points).toHaveLength(9)
    // Sube 2 y gira a la izquierda: la punta (5.º vértice) llega a f3 en horizontal,
    // por la derecha, un poco antes de su centro.
    const [tipX, tipY] = points[4]!
    expect(tipY).toBeCloseTo(5.5)
    expect(tipX).toBeGreaterThan(5.5)
    expect(tipX).toBeLessThan(6)
    // Primer tramo vertical (el largo): el inicio está en la columna de g1.
    const xs = [points[0]![0], points[8]![0]]
    expect(Math.min(...xs)).toBeCloseTo(6.5 - 0.12)
    expect(Math.max(...xs)).toBeCloseTo(6.5 + 0.12)
  })
})
