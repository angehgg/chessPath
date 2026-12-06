// Copia los binarios de Stockfish (build "lite") desde node_modules a public/stockfish/.
//
// ¿Por qué copiar? Lo que está en public/ Vite lo sirve tal cual, sin empaquetarlo.
// El motor se carga como Web Worker con `new Worker('/stockfish/...')`, y el .js
// busca su .wasm en la misma carpeta, así que tienen que estar juntos y con su
// nombre original. Se ejecuta antes de `dev` y `build` (ver package.json).
//
// Solo copiamos la build lite (~1,1 MB comprimida): la "full" pesa ~75 MB.

import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const pkgDir = dirname(require.resolve('stockfish/package.json'))
const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'stockfish')

const FILES = [
  ['bin/stockfish-19-lite.js', 'stockfish-19-lite.js'], // multihilo (necesita COOP/COEP)
  ['bin/stockfish-19-lite.wasm', 'stockfish-19-lite.wasm'],
  ['bin/stockfish-19-lite-single.js', 'stockfish-19-lite-single.js'], // un hilo (respaldo)
  ['bin/stockfish-19-lite-single.wasm', 'stockfish-19-lite-single.wasm'],
  ['Copying.txt', 'Copying.txt'], // licencia GPL v3: hay que distribuirla con el motor
]

mkdirSync(outDir, { recursive: true })
let copied = 0
for (const [from, to] of FILES) {
  const src = join(pkgDir, from)
  const dest = join(outDir, to)
  // Solo si falta o ha cambiado de tamaño (p. ej. tras actualizar el paquete).
  if (existsSync(dest) && statSync(dest).size === statSync(src).size) continue
  copyFileSync(src, dest)
  copied++
}
if (copied > 0) console.log(`stockfish: ${copied} fichero(s) copiados a public/stockfish/`)
