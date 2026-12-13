// Carga de la base de aperturas en el navegador.
//
// public/openings/manifest.json dice cómo se llaman los binarios de esta versión
// (el nombre lleva el hash del contenido). Se piden los dos con `fetch` como
// ArrayBuffer y se leen con DataView (ver format.ts).

import type { OpeningsManifest } from './format'
import { BinaryOpeningProvider, type OpeningProvider } from './provider'

let loading: Promise<OpeningProvider> | null = null

/** Carga la base (una sola vez: las siguientes llamadas reciben la misma promesa). */
export function loadOpeningProvider(): Promise<OpeningProvider> {
  loading ??= load().catch((err: unknown) => {
    loading = null // si falla, que se pueda reintentar
    throw err
  })
  return loading
}

async function load(): Promise<OpeningProvider> {
  const base = `${import.meta.env.BASE_URL}openings/`
  // El manifiesto cambia con cada versión de los datos: sin caché.
  const manifest = (await fetchOk(`${base}manifest.json`, { cache: 'no-cache' }).then((r) =>
    r.json(),
  )) as OpeningsManifest
  const [book, names] = await Promise.all([
    fetchOk(base + manifest.book).then((r) => r.arrayBuffer()),
    fetchOk(base + manifest.names).then((r) => r.arrayBuffer()),
  ])
  return new BinaryOpeningProvider(book, names)
}

async function fetchOk(url: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(url, init)
  if (!response.ok) throw new Error(`No se pudo cargar ${url} (${response.status})`)
  return response
}
