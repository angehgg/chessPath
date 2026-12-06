import { useEffect } from 'react'
import type { GameStore } from '../store/gameStore'

/**
 * Flechas ← →, Inicio y Fin para moverse por la partida. `useEffect` registra el
 * listener al montar la página y lo quita (la función devuelta) al salir.
 */
export function useKeyboardNavigation(store: GameStore) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const s = store.getState() // leemos el estado en el momento de pulsar
      if (e.key === 'ArrowLeft') s.goBack()
      else if (e.key === 'ArrowRight') s.goForward()
      else if (e.key === 'Home') s.goToStart()
      else if (e.key === 'End') s.goToEnd()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [store])
}
