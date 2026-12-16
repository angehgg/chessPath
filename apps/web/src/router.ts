// Enrutado mínimo sin librerías: cada pantalla tiene su URL ('/', '/aperturas/espanola'...)
// y los botones atrás/adelante del navegador funcionan.
//
// - `history.pushState` cambia la URL sin recargar la página.
// - El evento `popstate` avisa cuando el usuario pulsa atrás/adelante.
// - `useSyncExternalStore` conecta React con algo externo (aquí, la URL).
// El componente <Link> está en components/Link.tsx.

import { useSyncExternalStore } from 'react'

const NAVIGATE_EVENT = 'chesspath:navigate'

// Prefijo donde está publicada la app: '/' en local, '/chessPath/' en GitHub Pages.
// Lo pone Vite a partir de la opción `base` (ver vite.config.ts).
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

/** Convierte una ruta interna ('/jugar') en la URL real ('/chessPath/jugar'). */
export function withBase(path: string): string {
  return BASE + path
}

/** Quita el prefijo a la URL real para obtener la ruta interna. */
function currentPath(): string {
  const path = window.location.pathname
  const inner = path.startsWith(BASE) ? path.slice(BASE.length) : path
  // Sin barra final: GitHub Pages sirve cada página como carpeta ('/jugar/'), y la
  // app compara rutas sin ella ('/jugar').
  const clean = inner.replace(/\/+$/, '')
  return clean === '' ? '/' : clean
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange)
  window.addEventListener(NAVIGATE_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(NAVIGATE_EVENT, onChange)
  }
}

/** La ruta actual, p. ej. '/aperturas/espanola'. El componente se repinta cuando cambia. */
export function usePath(): string {
  return useSyncExternalStore(subscribe, currentPath)
}

export function navigate(to: string): void {
  if (to === currentPath()) return
  window.history.pushState(null, '', withBase(to))
  window.dispatchEvent(new Event(NAVIGATE_EVENT))
  window.scrollTo(0, 0)
}
