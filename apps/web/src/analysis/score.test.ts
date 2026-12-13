import { describe, expect, it } from 'vitest'
import { formatScore, whiteScore } from './score'

describe('whiteScore', () => {
  it('con blancas al turno no cambia; con negras, cambia el signo', () => {
    expect(whiteScore({ kind: 'cp', value: 40 }, 'w')).toEqual({ kind: 'cp', value: 40 })
    expect(whiteScore({ kind: 'cp', value: 40 }, 'b')).toEqual({ kind: 'cp', value: -40 })
    expect(whiteScore({ kind: 'mate', value: 3 }, 'b')).toEqual({ kind: 'mate', value: -3 })
  })
})

describe('formatScore', () => {
  it('centipeones en peones con un decimal y signo', () => {
    expect(formatScore({ kind: 'cp', value: 37 })).toBe('+0.4')
    expect(formatScore({ kind: 'cp', value: -120 })).toBe('−1.2')
    expect(formatScore({ kind: 'cp', value: 0 })).toBe('+0.0')
  })

  it('mates como M3 / −M2', () => {
    expect(formatScore({ kind: 'mate', value: 3 })).toBe('M3')
    expect(formatScore({ kind: 'mate', value: -2 })).toBe('−M2')
  })
})
