// Panel «Todos los movimientos»: el árbol completo de la apertura, con cada rama del
// color de su variante. Aparece EN EL LUGAR DEL TABLERO (mismo tamaño), y el panel de
// la práctica sigue a su lado.
//
// Elegir una miniatura cierra el árbol y lleva esa posición al tablero (allí el panel
// ofrece «Reproducir jugadas» para ver cómo se llega). ✕ o Esc lo cierran sin elegir.

import { useEffect, useMemo, useRef } from 'react'
import type { OpeningNode, OpeningTree } from '../openings/tree'
import { OpeningTreeView } from './OpeningTreeView'
import './OpeningExplorer.css'

/** Lo que el explorador necesita de cada variante: su nombre, color y posiciones. */
export type ExplorerVariant = { name: string; color: string; ids: ReadonlySet<string> }

type Props = {
  tree: OpeningTree
  variants: readonly ExplorerVariant[]
  /** Posición resaltada al abrir (la que se está practicando). */
  initialId: string
  /** Se elige una posición del árbol. */
  onSelect: (node: OpeningNode) => void
  /** Se cierra sin elegir (botón ✕ o Esc). */
  onClose: () => void
  /**
   * Cerrar también al tocar fuera del árbol (en el móvil, donde no se ve la ✕). No
   * cuentan la barra de acciones (su botón «Árbol» ya lo abre y lo cierra) ni las hojas.
   */
  closeOnOutside?: boolean
}

export function OpeningExplorer({
  tree,
  variants,
  initialId,
  onSelect,
  onClose,
  closeOnOutside = false,
}: Props) {
  const ref = useRef<HTMLElement>(null)

  // Esc cierra el árbol (ya no es un <dialog>, así que lo escuchamos a mano).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Un toque fuera del árbol vuelve al tablero.
  useEffect(() => {
    if (!closeOnOutside) return
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Element
      if (ref.current?.contains(target) || target.closest('.gs-actions, dialog')) return
      onClose()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [closeOnOutside, onClose])

  // Color de la rama que llega a cada posición: el de la PRIMERA variante que pasa por
  // ella. Como cada carril del árbol sigue la continuación principal (la de la variante
  // que apareció antes), así un carril entero es de un solo color.
  const colors = useMemo(() => {
    const map = new Map<string, string>()
    for (const id of tree.nodes.keys()) {
      const v = variants.find((variant) => variant.ids.has(id))
      if (v !== undefined) map.set(id, v.color)
    }
    return map
  }, [tree, variants])

  return (
    <section ref={ref} className="explorer" aria-labelledby="explorer-title">
      <header className="explorer-header">
        <h2 id="explorer-title">Todos los movimientos</h2>
        <button type="button" className="btn explorer-close" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>
      </header>
      <ul className="explorer-legend" aria-label="Variantes">
        {variants.map((v) => (
          <li key={v.name}>
            <span className="legend-swatch" style={{ background: v.color }} />
            {v.name}
          </li>
        ))}
      </ul>

      <OpeningTreeView
        tree={tree}
        selectedId={initialId}
        onSelect={onSelect}
        colorOf={(n) => colors.get(n.id)}
      />
    </section>
  )
}
