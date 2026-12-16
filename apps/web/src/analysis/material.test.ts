import { parseFen, START_FEN } from '@chesspath/engine'
import { describe, expect, it } from 'vitest'
import { materialOf } from './material'

const at = parseFen

describe('materialOf', () => {
  it('al empezar no hay capturas ni ventaja', () => {
    expect(materialOf(at(START_FEN))).toEqual({
      captured: { w: [], b: [] },
      advantage: { w: 0, b: 0 },
    })
  })

  it('cuenta las capturas de cada bando y la ventaja', () => {
    // Faltan un caballo negro y un peón blanco: las blancas ganan por 2.
    const m = materialOf(at('r1bqkbnr/pppppppp/8/8/8/8/1PPPPPPP/RNBQKBNR w KQkq - 0 1'))
    expect(m.captured.w).toEqual(['n'])
    expect(m.captured.b).toEqual(['p'])
    expect(m.advantage).toEqual({ w: 2, b: 0 })
  })

  it('ordena las capturas de menos a más valor', () => {
    const m = materialOf(at('1nb1kbn1/1ppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1'))
    expect(m.captured.w).toEqual(['p', 'r', 'r', 'q'])
    expect(m.advantage).toEqual({ w: 20, b: 0 })
  })

  it('una coronación cuenta como peón capturado y suma la dama nueva', () => {
    // Las blancas tienen dos damas y siete peones.
    const m = materialOf(at('rnbqkbnr/pppppppp/8/8/8/8/1PPPPPPP/RNBQKBNQ w KQkq - 0 1'))
    expect(m.captured.b).toEqual(['p', 'r'])
    expect(m.advantage).toEqual({ w: 3, b: 0 })
  })
})
