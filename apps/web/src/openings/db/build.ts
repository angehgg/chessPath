// Construcción de la base de aperturas a partir de líneas fuente (eco, nombre, PGN).
//
// Es la parte PURA del build: no lee ni escribe ficheros (eso lo hace
// scripts/build-openings.ts). Así los tests pueden construir una base en memoria.
//
// Nada aquí sabe de ninguna apertura concreta: todo sale de las líneas.

import { hashPosition, initialPosition, keyToHex, parsePgn, updateHash } from '@chesspath/engine'
import { type BookEntry, encodeMove, type NameEntry, writeBook, writeNames } from './format'

/** Una línea fuente, como una fila del TSV de lichess: `eco  name  pgn`. */
export type SourceLine = { eco: string; name: string; pgn: string }

export type BuiltDatabase = {
  book: Uint8Array
  names: Uint8Array
  /** Avisos (p. ej. dos nombres para la misma posición). */
  warnings: string[]
  stats: { lines: number; bookEntries: number; names: number }
}

/** Lee un TSV de lichess (con cabecera `eco	name	pgn`). Ignora líneas vacías y `#`. */
export function parseTsv(text: string, source = 'tsv'): SourceLine[] {
  const rows = text.split(/\r?\n/).filter((l) => l.trim() !== '' && !l.startsWith('#'))
  const header = rows.shift()?.split('\t') ?? []
  const col = (name: string) => {
    const i = header.indexOf(name)
    if (i < 0) throw new Error(`${source}: falta la columna «${name}» en la cabecera`)
    return i
  }
  const [eco, name, pgn] = [col('eco'), col('name'), col('pgn')]
  return rows.map((row, i) => {
    const cells = row.split('\t')
    const line = { eco: cells[eco] ?? '', name: cells[name] ?? '', pgn: cells[pgn] ?? '' }
    if (!line.eco || !line.name || !line.pgn)
      throw new Error(`${source}, fila ${i + 2}: faltan datos («${row}»)`)
    return line
  })
}

export function buildDatabase(lines: readonly SourceLine[]): BuiltDatabase {
  const warnings: string[] = []
  // LIBRO: por posición, sus jugadas de teoría con su peso.
  const book = new Map<string, BookEntry>() // clave: hash + jugada
  // NOMBRES: por posición final de cada línea.
  const names = new Map<string, NameEntry>()

  for (const line of lines) {
    let parsed
    try {
      parsed = parsePgn(line.pgn)
    } catch (err) {
      throw new Error(`${line.eco} ${line.name}: ${(err as Error).message}`, { cause: err })
    }

    // Recorremos la línea con el hash incremental. Cada (posición, jugada siguiente)
    // va al LIBRO: así TODAS las posiciones de la línea quedan dentro de la teoría.
    let pos = initialPosition()
    let key = hashPosition(pos)
    parsed.moves.forEach((move, i) => {
      const code = encodeMove(pos, move)
      const id = `${keyToHex(key)}:${code}`
      const entry = book.get(id)
      if (entry) entry.weight++
      else book.set(id, { key, move: code, weight: 1 })
      const next = parsed.positions[i]!
      key = updateHash(key, pos, move, next)
      pos = next
    })

    // NOMBRES: solo la posición final. Si ya tenía otro nombre, gana la línea más
    // corta (la posición se alcanza antes con ella); si empatan, el orden alfabético.
    const plies = parsed.moves.length
    const candidate: NameEntry = { key, eco: line.eco, name: line.name, plies }
    const hex = keyToHex(key)
    const previous = names.get(hex)
    if (!previous) {
      names.set(hex, candidate)
    } else if (previous.name !== line.name || previous.eco !== line.eco) {
      const wins = plies < previous.plies || (plies === previous.plies && line.name < previous.name)
      const [winner, loser] = wins ? [candidate, previous] : [previous, candidate]
      warnings.push(
        `Posición ${hex} con dos nombres: «${winner.eco} ${winner.name}» (${winner.plies} medias jugadas) gana a «${loser.eco} ${loser.name}» (${loser.plies}).`,
      )
      if (wins) names.set(hex, candidate)
    }
  }

  return {
    book: writeBook([...book.values()]),
    names: writeNames([...names.values()]),
    warnings,
    stats: { lines: lines.length, bookEntries: book.size, names: names.size },
  }
}
