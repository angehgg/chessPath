// ¿Pantalla de móvil? Las pantallas con tablero cambian de distribución en móvil (ver
// GameScreen.tsx), y no basta con CSS: cambia el orden y qué se muestra.
// `useSyncExternalStore` lee la media query y vuelve a pintar si cambia (al girar el
// móvil o al estrechar la ventana).

import { useSyncExternalStore } from 'react'

/** El mismo corte que el CSS de móvil. */
export const MOBILE_QUERY = '(max-width: 640px)'

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const isMobile = () => window.matchMedia(MOBILE_QUERY).matches

export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, isMobile, () => false)
}
