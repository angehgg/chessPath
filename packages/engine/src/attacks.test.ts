import { describe, expect, it } from 'vitest'
import { isSquareAttacked } from './attacks'
import { parseFen } from './fen'
import { initialPosition } from './position'
import { sq } from './test-utils'

function attacked(fen: string, square: string, by: 'w' | 'b'): boolean {
  return isSquareAttacked(parseFen(fen), sq(square), by)
}

describe('isSquareAttacked', () => {
  it('peones: solo en diagonal hacia delante', () => {
    const fen = '8/8/8/8/4P3/8/8/8 w - - 0 1'
    expect(attacked(fen, 'd5', 'w')).toBe(true)
    expect(attacked(fen, 'f5', 'w')).toBe(true)
    expect(attacked(fen, 'e5', 'w')).toBe(false) // de frente no ataca
    expect(attacked(fen, 'd3', 'w')).toBe(false) // hacia atrás no ataca
    const black = '8/8/8/4p3/8/8/8/8 b - - 0 1'
    expect(attacked(black, 'd4', 'b')).toBe(true)
    expect(attacked(black, 'd6', 'b')).toBe(false)
  })
  it('caballo y rey', () => {
    expect(attacked('8/8/8/8/3N4/8/8/8 w - - 0 1', 'e6', 'w')).toBe(true)
    expect(attacked('8/8/8/8/3N4/8/8/8 w - - 0 1', 'e5', 'w')).toBe(false)
    expect(attacked('8/8/8/8/3k4/8/8/8 w - - 0 1', 'e5', 'b')).toBe(true)
  })
  it('deslizantes: la primera pieza tapa la línea', () => {
    const fen = 'R2p3k/8/8/8/8/8/8/7K w - - 0 1' // torre a8, peón negro d8
    expect(attacked(fen, 'c8', 'w')).toBe(true)
    expect(attacked(fen, 'd8', 'w')).toBe(true) // la pieza que tapa sí está atacada
    expect(attacked(fen, 'e8', 'w')).toBe(false)
    expect(attacked('8/8/8/8/8/8/1B6/8 w - - 0 1', 'h8', 'w')).toBe(true)
    expect(attacked('8/8/8/8/8/8/1Q6/8 w - - 0 1', 'b8', 'w')).toBe(true)
  })
  it('no confunde colores', () => {
    expect(attacked('8/8/8/8/3n4/8/8/8 w - - 0 1', 'e6', 'w')).toBe(false)
  })
  it('posición inicial: la fila 3 la atacan las blancas, la 5 nadie', () => {
    const pos = initialPosition()
    for (const f of 'abcdefgh') {
      expect(isSquareAttacked(pos, sq(`${f}3`), 'w')).toBe(true)
      expect(isSquareAttacked(pos, sq(`${f}5`), 'w')).toBe(false)
      expect(isSquareAttacked(pos, sq(`${f}5`), 'b')).toBe(false)
    }
  })
})
