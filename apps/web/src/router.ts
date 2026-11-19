// Enrutado mínimo sin librerías: cada pantalla tiene su URL ('/', '/aperturas/espanola'...)
// y los botones atrás/adelante del navegador funcionan.
//
// - `history.pushState` cambia la URL sin recargar la página.
// - El evento `popstate` avisa cuando el usuario pulsa atrás/adelante.
// - `useSyncExternalStore` conecta React con algo externo (aquí, la URL).
// El componente <Link> está en components/Link.tsx.

import { useSyncExternalStore } from 'react'

const NAVIGATE_EVENT = 'chesspath:navigate'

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
  return useSyncExternalStore(subscribe, () => window.location.pathname)
}

export function navigate(to: string): void {
  if (to === window.location.pathname) return
  window.history.pushState(null, '', to)
  window.dispatchEvent(new Event(NAVIGATE_EVENT))
  window.scrollTo(0, 0)
}
