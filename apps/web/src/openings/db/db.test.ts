// Tests de la base de aperturas: formato, build y detección.
// Usan los datos REALES (data/openings/*.tsv, la base completa de lichess), construidos en memoria
// con el mismo código que el script de build.

import {
  applyMove,
  type HistoryEntry,
  hashPosition,
  initialPosition,
  keyToHex,
  parsePgn,
  parseFen,
  sanToMove,
} from '@chesspath/engine'
import { describe, expect, it } from 'vitest'
import { buildDatabase, parseTsv, type SourceLine } from './build'
import { type Detection, detect, type DetectionEntry } from './detect'
import { BookReader, codeToEco, decodeMove, ecoToCode, encodeMove, NamesReader } from './format'
import { BinaryOpeningProvider } from './provider'

// Los tests de detección usan datos FIJOS (test-data/), no los de la app: así no
// cambian al pasar de la fase 1 (solo la Española) a la base completa.
const TEST_TSV = import.meta.glob<string>('./test-data/*.tsv', {
  query: '?raw',
  import: 'default',
  eager: true,
})

// Los datos reales de la app (data/openings), solo para comprobar que se construyen.
const APP_TSV = import.meta.glob<string>('../../../data/openings/*.tsv', {
  query: '?raw',
  import: 'default',
  eager: true,
})

function linesFrom(files: Record<string, string>): SourceLine[] {
  return Object.entries(files).flatMap(([file, text]) => parseTsv(text, file))
}

function loadSourceLines(): SourceLine[] {
  return linesFrom(TEST_TSV)
}

function providerFrom(lines: readonly SourceLine[]) {
  const db = buildDatabase(lines)
  return {
    db,
    provider: new BinaryOpeningProvider(
      db.book.buffer as ArrayBuffer,
      db.names.buffer as ArrayBuffer,
    ),
  }
}

const { provider } = providerFrom(loadSourceLines())

/** Historial (jugadas y posiciones) a partir de jugadas SAN separadas por espacios. */
function entries(sans: string): DetectionEntry[] {
  const out: DetectionEntry[] = []
  let pos = initialPosition()
  for (const san of sans.split(' ').filter(Boolean)) {
    const move = sanToMove(pos, san)
    if (!move) throw new Error(`jugada ilegal en el test: ${san}`)
    pos = applyMove(pos, move)
    out.push({ move, position: pos })
  }
  return out
}

function run(sans: string, previous: Detection | null = null): Detection {
  const initial = previous?.initial ?? initialPosition()
  return detect(provider, initial, entries(sans), previous)
}

const last = (d: Detection) => d.plies.at(-1)!

describe('formato binario', () => {
  it('ECO ida y vuelta', () => {
    expect(ecoToCode('C60')).toBe(260)
    expect(codeToEco(260)).toBe('C60')
    expect(codeToEco(ecoToCode('A00'))).toBe('A00')
    expect(() => ecoToCode('F12')).toThrow(/ECO/)
  })

  it('jugadas en formato Polyglot, enroque incluido (rey captura torre)', () => {
    const pos = parseFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1')
    const short = sanToMove(pos, 'O-O')!
    const code = encodeMove(pos, short)
    expect(code & 63).toBe(7) // destino h1, como en Polyglot
    expect(decodeMove(pos, code)).toEqual(short)
    const long = sanToMove(pos, 'O-O-O')!
    expect(decodeMove(pos, encodeMove(pos, long))).toEqual(long)
    const promo = parseFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1')
    const q = sanToMove(promo, 'a8=Q')!
    expect(decodeMove(promo, encodeMove(promo, q))).toEqual(q)
  })

  it('el LIBRO está ordenado y las claves iguales van seguidas', () => {
    const { db } = providerFrom(loadSourceLines())
    const view = new DataView(db.book.buffer)
    for (let at = 16; at < db.book.length; at += 16) {
      const prev = view.getUint32(at - 16) * 2 ** 32 + view.getUint32(at - 12)
      const cur = view.getUint32(at) * 2 ** 32 + view.getUint32(at + 4)
      expect(cur).toBeGreaterThanOrEqual(prev)
    }
    // Desde la posición inicial la única jugada de la fase 1 es 1.e4.
    const reader = new BookReader(db.book.buffer as ArrayBuffer)
    const start = initialPosition()
    const moves = reader.entries(hashPosition(start)).map((e) => decodeMove(start, e.move))
    expect(moves).toEqual([sanToMove(start, 'e4')])
  })

  it('lee los nombres de vuelta', () => {
    const { db } = providerFrom(loadSourceLines())
    const names = new NamesReader(db.names.buffer as ArrayBuffer)
    const { positions } = parsePgn('1. e4 e5 2. Nf3 Nc6 3. Bb5')
    expect(names.get(hashPosition(positions.at(-1)!))).toEqual({
      eco: 'C60',
      name: 'Ruy Lopez',
      plies: 5,
    })
    expect(names.get(hashPosition(initialPosition()))).toBeNull()
  })
})

describe('build', () => {
  it('los datos reales de la app (data/openings) se construyen y nombran la Española', () => {
    const lines = linesFrom(APP_TSV)
    expect(lines.length).toBeGreaterThan(0)
    const { provider: p } = providerFrom(lines) // lanza si alguna línea es ilegal
    const { positions } = parsePgn('1. e4 e5 2. Nf3 Nc6 3. Bb5')
    expect(p.nameAt(hashPosition(positions.at(-1)!))?.eco).toBe('C60')
  }, 120_000) // ~3.900 líneas validadas jugada a jugada: tarda bastante más de 5 s

  it('dos nombres para la misma posición: gana la línea más corta y se avisa', () => {
    const { db, provider: p } = providerFrom([
      { eco: 'C60', name: 'Larga', pgn: '1. Nf3 Nc6 2. e4 e5 3. Bb5' },
      { eco: 'C60', name: 'Corta', pgn: '1. e4 e5 2. Nf3 Nc6 3. Bb5' },
      // Misma posición en MENOS medias jugadas no es posible aquí; probamos el empate
      // de longitud: gana el orden alfabético («Corta» < «Larga»).
    ])
    expect(db.warnings).toHaveLength(1)
    expect(db.warnings[0]).toMatch(/«C60 Corta».*gana a «C60 Larga»/)
    const { positions } = parsePgn('1. e4 e5 2. Nf3 Nc6 3. Bb5')
    expect(p.nameAt(hashPosition(positions.at(-1)!))?.name).toBe('Corta')
  })

  it('con longitudes distintas gana la más corta', () => {
    // Misma posición final: 1.Nf3 Nf6 2.Ng1 Ng8 (4 medias) = posición inicial con
    // otros relojes; la de 0 jugadas no es una línea, así que usamos dos caminos a la
    // misma posición de distinta longitud.
    const { db, provider: p } = providerFrom([
      { eco: 'A00', name: 'Rodeo', pgn: '1. Nf3 Nf6 2. Ng1 Ng8 3. e4' },
      { eco: 'B00', name: 'Directa', pgn: '1. e4' },
    ])
    expect(db.warnings[0]).toMatch(/«B00 Directa» \(1 medias jugadas\) gana/)
    const { positions } = parsePgn('1. e4')
    expect(p.nameAt(hashPosition(positions[0]!))?.name).toBe('Directa')
  })

  it('lanza si una línea fuente tiene una jugada ilegal', () => {
    expect(() => buildDatabase([{ eco: 'C60', name: 'Mal', pgn: '1. e4 e4' }])).toThrow(/Mal/)
  })
})

describe('detección', () => {
  it('2) 1.e4 e5 2.Nf3 Nc6 3.Bb5 → Ruy Lopez (Española)', () => {
    const d = run('e4 e5 Nf3 Nc6 Bb5')
    expect(last(d).opening).toEqual({ eco: 'C60', name: 'Ruy Lopez' })
    expect(last(d).named).toBe(true)
    expect(last(d).inTheory).toBe(true)
    expect(d.plies.every((p) => p.inTheory)).toBe(true)
  })

  it('3) 1.Nf3 Nc6 2.e4 e5 3.Bb5 → mismo hash y misma apertura que el test 2', () => {
    const a = run('e4 e5 Nf3 Nc6 Bb5')
    const b = run('Nf3 Nc6 e4 e5 Bb5')
    expect(keyToHex(last(b).key)).toBe(keyToHex(last(a).key))
    expect(last(b).opening).toEqual(last(a).opening)
    // Con datos solo de la Española, 1.Nf3 no es teoría: se sale y se vuelve a entrar
    // en 2...e5 (la posición de 1.e4 e5 2.Nf3 Nc6).
    expect(b.plies[1]!.inTheory).toBe(false)
    expect(b.plies[4]!.reenteredAt).toBe(4)
  })

  it('4) tras 1.e4 el hash coincide con el de esa posición sin casilla al paso', () => {
    const d = run('e4')
    const noEp = parseFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1')
    expect(keyToHex(last(d).key)).toBe(keyToHex(hashPosition(noEp)))
  })

  it('5) 3...a6 → Morphy Defense; 3...Nf6 → Berlin Defense', () => {
    expect(last(run('e4 e5 Nf3 Nc6 Bb5 a6')).opening?.name).toBe('Ruy Lopez: Morphy Defense')
    expect(last(run('e4 e5 Nf3 Nc6 Bb5 Nf6')).opening?.name).toBe('Ruy Lopez: Berlin Defense')
  })

  it('el nombre se hereda en las posiciones sin nombre propio', () => {
    const d = run('e4 e5 Nf3 Nc6 Bb5 a6 Ba4') // 4.Ba4 no tiene nombre en la base
    expect(last(d).named).toBe(false)
    expect(last(d).opening?.name).toBe('Ruy Lopez: Morphy Defense')
  })

  it('6) sale de teoría y vuelve a entrar por transposición', () => {
    // Teoría: …6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 (C92).
    // Partida: …6.Re1 d6?! (fuera) 7.c3 b5 8.Bb3 (misma posición que tras 8.c3 de la
    // teoría) O-O 9.h3.
    const d = run('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 d6 c3 b5 Bb3 O-O h3')
    expect(d.plies[11]!.inTheory).toBe(true) // 6.Re1
    for (const ply of [12, 13, 14]) {
      expect(d.plies[ply]!.inTheory).toBe(false)
      expect(d.plies[ply]!.outSince).toBe(12) // «fuera de teoría desde 6…d6»
    }
    for (const ply of [15, 16, 17]) {
      expect(d.plies[ply]!.inTheory).toBe(true)
      expect(d.plies[ply]!.reenteredAt).toBe(15) // de vuelta con 8.Bb3
    }
    expect(last(d).opening).toEqual({ eco: 'C92', name: 'Ruy Lopez: Closed' })
    // Y las jugadas de teoría que había en la posición anterior a salir (tras 6.Re1):
    const before = d.entries[10]!.position
    const book = provider.bookMoves(before, d.plies[11]!.key)
    expect(book.map((b) => b.move)).toEqual([sanToMove(before, 'b5')])
  })

  it('7) retroceder y jugar otra variante recalcula bien (y reutiliza lo común)', () => {
    const morphy = run('e4 e5 Nf3 Nc6 Bb5 a6 Ba4')
    // Como hace la partida: se truncan las jugadas desde la 6 y se juega 3...Nf6.
    const kept = morphy.entries.slice(0, 5)
    const pos = kept.at(-1)!.position
    const move = sanToMove(pos, 'Nf6')!
    const berlin: DetectionEntry[] = [...kept, { move, position: applyMove(pos, move) }]
    const updated = detect(provider, morphy.initial, berlin, morphy)

    expect(updated.plies).toHaveLength(7)
    expect(last(updated).opening?.name).toBe('Ruy Lopez: Berlin Defense')
    // Lo común se reutiliza tal cual (mismos objetos)…
    for (let i = 0; i <= 5; i++) expect(updated.plies[i]).toBe(morphy.plies[i])
    // …y el resultado es idéntico a calcularlo desde cero.
    const fresh = detect(provider, morphy.initial, berlin)
    expect(updated.plies).toEqual(fresh.plies)
  })

  it('funciona con el historial real de una partida (HistoryEntry del motor)', () => {
    const history: HistoryEntry[] = entries('e4 e5 Nf3 Nc6 Bb5').map((e) => ({
      ...e,
      san: '',
      rules: 'standard',
      captured: null,
    }))
    expect(last(detect(provider, initialPosition(), history)).opening?.eco).toBe('C60')
  })

  it('importar un PGN usa el mismo proceso', () => {
    const { moves, positions } = parsePgn(
      '[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 {Berlinesa} 4. O-O *',
    )
    const d = detect(
      provider,
      initialPosition(),
      moves.map((move, i) => ({ move, position: positions[i]! })),
    )
    expect(last(d).opening?.name).toBe('Ruy Lopez: Berlin Defense')
    expect(last(d).inTheory).toBe(true) // 4.O-O sigue en teoría (lleva a Rio Gambit / Berlin Wall)
  })
})
