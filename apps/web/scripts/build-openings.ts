// Genera los binarios de la base de aperturas a partir de data/openings/*.tsv.
//
//   data/openings/*.tsv  →  public/openings/book.<hash>.bin    (LIBRO, formato Polyglot)
//                           public/openings/names.<hash>.bin   (NOMBRES)
//                           public/openings/manifest.json      (qué ficheros cargar)
//
// El <hash> es del CONTENIDO: si los datos no cambian, el nombre tampoco, y el
// navegador puede guardarlos en caché para siempre. El manifiesto (pequeño) es lo
// único que hay que volver a pedir.
//
// Se ejecuta con tsx (TypeScript en Node) antes de `dev` y `build`. Toda la lógica
// está en src/openings/db/build.ts: este fichero solo lee y escribe ficheros.

import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildDatabase, parseTsv } from '../src/openings/db/build'
import type { OpeningsManifest } from '../src/openings/db/format'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = join(root, 'data', 'openings')
const outDir = join(root, 'public', 'openings')

const files = readdirSync(dataDir)
  .filter((f) => f.endsWith('.tsv'))
  .sort()
const lines = files.flatMap((f) => parseTsv(readFileSync(join(dataDir, f), 'utf8'), f))
const db = buildDatabase(lines)

for (const warning of db.warnings) console.warn(`[aperturas] aviso: ${warning}`)

/** Nombre con el hash del contenido: book.1a2b3c4d5e.bin */
function versioned(prefix: string, bytes: Uint8Array): string {
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 10)
  return `${prefix}.${hash}.bin`
}

const manifest: OpeningsManifest = {
  book: versioned('book', db.book),
  names: versioned('names', db.names),
}

// Carpeta generada: se vacía para no dejar versiones viejas.
rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })
writeFileSync(join(outDir, manifest.book), db.book)
writeFileSync(join(outDir, manifest.names), db.names)
writeFileSync(join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)

console.log(
  `[aperturas] ${files.length} fichero(s), ${db.stats.lines} líneas → ` +
    `${db.stats.bookEntries} jugadas de libro (${db.book.length} B), ` +
    `${db.stats.names} nombres (${db.names.length} B)`,
)
