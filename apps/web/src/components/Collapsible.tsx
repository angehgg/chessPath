// Párrafo que se muestra recortado a pocas líneas (con «…») y un botón «Leer más» para
// verlo entero. El botón solo aparece si de verdad hay texto escondido.
//
// Cuántas líneas se ven lo decide el CSS (`-webkit-line-clamp` en `.collapsible`), así
// puede cambiar según el tamaño de la pantalla sin tocar este componente.

import { useLayoutEffect, useRef, useState } from 'react'

type Props = {
  text: string
  className?: string
}

export function Collapsible({ text, className }: Props) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [open, setOpen] = useState(false)
  // ¿Se corta el texto cuando está plegado? (Si no, sobra el botón.)
  const [clipped, setClipped] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || open) return
    // Recortado = el contenido es más alto que la caja visible. Se vuelve a medir al
    // cambiar el ancho (girar el móvil, redimensionar la ventana…).
    const measure = () => setClipped(el.scrollHeight > el.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [text, open])

  return (
    <div className={`collapsible-wrap${className ? ` ${className}` : ''}`}>
      <p ref={ref} className={`collapsible${open ? ' open' : ''}`}>
        {text}
      </p>
      {(clipped || open) && (
        <button
          type="button"
          className="link-button collapsible-toggle"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Leer menos' : 'Leer más'}
        </button>
      )}
    </div>
  )
}
