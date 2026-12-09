// Qué permite el dispositivo y, a partir de ahí, con qué configuración arrancar Stockfish.
//
// `detectCapabilities` lee el navegador; `chooseProfile` es una función pura
// (capacidades → configuración) para poder probarla con dispositivos inventados.

export type Capabilities = {
  wasm: boolean
  /** SharedArrayBuffer usable: hace falta para el multihilo (cabeceras COOP/COEP). */
  threadsAvailable: boolean
  cores: number
  /** GB de RAM aproximados. Solo Chrome/Edge lo dicen; en el resto, `null`. */
  memoryGb: number | null
  /** Pantalla táctil sin ratón ≈ móvil o tablet. */
  mobile: boolean
}

export type Build = 'lite' | 'lite-single'

export type EngineProfile = {
  build: Build
  threads: number
  hashMb: number
}

/** Ruta del Worker de cada build (los copia scripts/copy-stockfish.mjs a public/). */
export const BUILD_URL: Record<Build, string> = {
  lite: `${import.meta.env.BASE_URL}stockfish/stockfish-19-lite.js`,
  'lite-single': `${import.meta.env.BASE_URL}stockfish/stockfish-19-lite-single.js`,
}

export function detectCapabilities(): Capabilities {
  // `deviceMemory` no está en los tipos de TypeScript porque no es estándar en todos.
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  return {
    wasm: typeof WebAssembly === 'object',
    threadsAvailable: typeof SharedArrayBuffer !== 'undefined' && self.crossOriginIsolated === true,
    cores: navigator.hardwareConcurrency || 1,
    memoryGb: memory ?? null,
    mobile: matchMedia('(pointer: coarse)').matches,
  }
}

/** Configuración inicial según las capacidades, o `null` si el navegador no puede con el motor. */
export function chooseProfile(c: Capabilities): EngineProfile | null {
  if (!c.wasm) return null

  // Lo que no sabemos (memoria null) lo tratamos con prudencia solo en móvil.
  const lowEnd = c.mobile || (c.memoryGb !== null && c.memoryGb <= 4)
  const hashMb = lowEnd ? 32 : 64

  if (!c.threadsAvailable || c.cores <= 1) return { build: 'lite-single', threads: 1, hashMb }

  return {
    build: 'lite',
    // Dejamos un núcleo libre para la interfaz, y ponemos tope para no calentar el equipo.
    threads: Math.max(1, Math.min(c.cores - 1, lowEnd ? 2 : 4)),
    hashMb,
  }
}

/** Si una build falla al cargar, a cuál bajar. `null` = ya no queda nada que probar. */
export function fallbackProfile(p: EngineProfile): EngineProfile | null {
  return p.build === 'lite' ? { build: 'lite-single', threads: 1, hashMb: p.hashMb } : null
}
