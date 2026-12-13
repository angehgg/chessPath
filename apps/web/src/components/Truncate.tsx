// Texto de una sola línea: si no cabe, se corta con «…» y al pasar el ratón aparece
// un recuadro con el texto completo.
//
// El recuadro usa `position: fixed` calculada con getBoundingClientRect: así no lo
// recorta un contenedor con barra de desplazamiento (como el panel de práctica).

import { type ElementType, useState } from 'react'

type Props = {
  text: string
  /** Etiqueta HTML que se pinta ('span' por defecto; 'h2' para un título). */
  as?: ElementType
  className?: string
}

export function Truncate({ text, as: Tag = 'span', className }: Props) {
  // Dónde mostrar el recuadro (null = oculto).
  const [tip, setTip] = useState<{ left: number; top: number } | null>(null)

  function show(event: React.MouseEvent<HTMLElement>) {
    const el = event.currentTarget
    // Solo si de verdad está cortado: el contenido es más ancho que la caja.
    if (el.scrollWidth <= el.clientWidth) return
    const rect = el.getBoundingClientRect()
    setTip({ left: rect.left, top: rect.bottom + 6 })
  }

  return (
    <>
      <Tag
        className={`truncate${className ? ` ${className}` : ''}`}
        onMouseEnter={show}
        onMouseLeave={() => setTip(null)}
      >
        {text}
      </Tag>
      {tip && (
        <span className="truncate-tip" role="tooltip" style={tip}>
          {text}
        </span>
      )}
    </>
  )
}
