import { describe, expect, it } from 'vitest'
import { applyMove } from './apply'
import { parseFen } from './fen'
import { legalMoves } from './legal'
import { parsePgn } from './pgn'
import { initialPosition } from './position'
import { sanToMove } from './san'
import type { Position } from './types'
import { enPassantHashFile, hashPosition, keyToHex, sameKey, updateHash } from './zobrist'

/** Hash tras una lista de jugadas SAN, calculado INCREMENTALMENTE. */
function incremental(sans: string[]) {
  let pos = initialPosition()
  let key = hashPosition(pos)
  for (const san of sans) {
    const move = sanToMove(pos, san)
    if (!move) throw new Error(`jugada ilegal en el test: ${san}`)
    const next = applyMove(pos, move)
    key = updateHash(key, pos, move, next)
    pos = next
  }
  return { key, pos }
}

describe('Zobrist: vectores de prueba oficiales de Polyglot', () => {
  // Especificación del formato Polyglot (http://hgm.nubati.net/book_format.html).
  const VECTORS: [string, string][] = [
    ['', '463b96181691fc9c'],
    ['e4', '823c9b50fd114196'],
    ['e4 d5', '0756b94461c50fb0'],
    ['e4 d5 e5', '662fafb965db29d4'],
    ['e4 d5 e5 f5', '22a48b5a8e47ff78'], // al paso en f6 que SÍ se puede tomar
    ['e4 d5 e5 f5 Ke2', '652a607ca3f242c1'], // las blancas pierden el enroque
    ['e4 d5 e5 f5 Ke2 Kf7', '00fdd303c946bdd9'],
    ['a4 b5 h4 b4 c4', '3c8123ea7b067637'], // al paso en c3 que se puede tomar
    ['a4 b5 h4 b4 c4 bxc3 Ra3', '5c3f9b829b279560'], // captura al paso y torre movida
  ]

  for (const [line, hex] of VECTORS) {
    it(`${line || 'posición inicial'} → ${hex}`, () => {
      const { key, pos } = incremental(line ? line.split(' ') : [])
      expect(keyToHex(key)).toBe(hex) // incremental
      expect(keyToHex(hashPosition(pos))).toBe(hex) // completo
    })
  }
})

describe('Zobrist: al paso', () => {
  it('tras 1.e4 el hash es el de la misma posición SIN casilla al paso', () => {
    const { pos } = incremental(['e4'])
    expect(pos.enPassant).not.toBeNull() // el motor la guarda, como en FEN…
    expect(enPassantHashFile(pos)).toBe(-1) // …pero nadie puede capturar
    const noEp = parseFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1')
    expect(sameKey(hashPosition(pos), hashPosition(noEp))).toBe(true)
  })

  it('no cuenta si la única captura al paso es ilegal (peón clavado)', () => {
    // Rey blanco en a5, peón blanco en e5 y torre negra en h5: tomar en d6 dejaría
    // el rey en jaque por la fila 5.
    const pinned = parseFen('4k3/8/8/K2pP2r/8/8/8/8 w - d6 0 2')
    expect(enPassantHashFile(pinned)).toBe(-1)
    const free = parseFen('4k3/8/8/3pP3/8/8/8/K7 w - d6 0 2')
    expect(enPassantHashFile(free)).toBe(3) // columna d
  })
})

describe('Zobrist: transposición y relojes', () => {
  it('1.e4 e5 2.Nf3 Nc6 3.Bb5 y 1.Nf3 Nc6 2.e4 e5 3.Bb5 dan el mismo hash', () => {
    const a = incremental('e4 e5 Nf3 Nc6 Bb5'.split(' '))
    const b = incremental('Nf3 Nc6 e4 e5 Bb5'.split(' '))
    expect(keyToHex(a.key)).toBe(keyToHex(b.key))
  })

  it('los relojes no cuentan', () => {
    const a = parseFen('4k3/8/8/8/8/8/8/4K2R w K - 0 1')
    const b = parseFen('4k3/8/8/8/8/8/8/4K2R w K - 37 80')
    expect(sameKey(hashPosition(a), hashPosition(b))).toBe(true)
  })
})

describe('Zobrist: el incremental coincide siempre con el completo', () => {
  /** Generador pseudoaleatorio con semilla: el test es reproducible. */
  function rng(seed: number) {
    return () => {
      seed = (seed * 1103515245 + 12345) >>> 0
      return seed / 2 ** 32
    }
  }

  it('en 200 partidas aleatorias de hasta 120 medias jugadas', () => {
    const random = rng(42)
    let checked = 0
    let mismatches = 0
    for (let game = 0; game < 200; game++) {
      let pos: Position = initialPosition()
      let key = hashPosition(pos)
      for (let ply = 0; ply < 120; ply++) {
        const moves = legalMoves(pos)
        if (moves.length === 0) break
        const move = moves[Math.floor(random() * moves.length)]!
        const next = applyMove(pos, move)
        key = updateHash(key, pos, move, next)
        pos = next
        if (!sameKey(key, hashPosition(pos))) mismatches++
        checked++
      }
    }
    expect(checked).toBeGreaterThan(10_000)
    expect(mismatches).toBe(0)
  })

  it('posiciones con enroques, promociones y al paso (desde FEN)', () => {
    const fens = [
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', // los cuatro enroques
      'r3k2r/1P6/8/8/8/8/6p1/R3K2R w KQkq - 0 1', // promociones con captura de torre
      '4k3/8/8/2pP4/8/8/8/4K3 w - c6 0 1', // al paso
    ]
    for (const fen of fens) {
      const pos = parseFen(fen)
      const key = hashPosition(pos)
      for (const move of legalMoves(pos)) {
        const next = applyMove(pos, move)
        expect(keyToHex(updateHash(key, pos, move, next))).toBe(keyToHex(hashPosition(next)))
      }
    }
  })
})

describe('PGN', () => {
  it('ignora cabeceras, números, comentarios, variantes y resultado', () => {
    const pgn = `[Event "Prueba"]
[White "A"]

1. e4 {buena} e5 2. Nf3 (2. f4 exf4) Nc6 $1 3. Bb5! a6 ; Morphy
1-0`
    const { moves } = parsePgn(pgn)
    expect(moves).toHaveLength(6)
  })

  it('formato de lichess: «1. e4 e5 2. Nf3»', () => {
    expect(parsePgn('1. e4 e5 2. Nf3').moves).toHaveLength(3)
  })

  it('lanza si una jugada no es legal', () => {
    expect(() => parsePgn('1. e4 e4')).toThrow(/e4/)
  })
})
