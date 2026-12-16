// Enlace interno: un <a> normal (se puede abrir en otra pestaña) que navega sin recargar.

import type { MouseEvent, ReactNode } from 'react'
import { navigate, withBase } from '../router'

type LinkProps = {
  to: string
  className?: string
  /** Para enlaces sin texto (solo un icono). */
  'aria-label'?: string
  children: ReactNode
}

export function Link({ to, className, 'aria-label': ariaLabel, children }: LinkProps) {
  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    // Ctrl/Cmd+clic o clic central: dejar que el navegador abra otra pestaña.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(to)
  }
  return (
    <a href={withBase(to)} className={className} aria-label={ariaLabel} onClick={handleClick}>
      {children}
    </a>
  )
}
