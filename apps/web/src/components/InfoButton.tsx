// Botón ⓘ que abre una ventanita con un texto (p. ej. la descripción de una apertura).
// Así el texto no ocupa sitio en la pantalla y el tablero puede ser más grande.
//
// Usa el atributo `popover` del navegador: se cierra solo con Esc o al hacer clic fuera.
// El navegador centra los popover en la pantalla; aquí se coloca bajo el botón (la
// posición se calcula al pulsarlo).

import { type CSSProperties, useId, useState } from 'react'
import { Icon } from './Icon'

type Props = {
  text: string
  /** Lo que lee un lector de pantalla y sale al pasar el ratón. */
  label: string
}

export function InfoButton({ text, label }: Props) {
  const id = useId()
  const [pos, setPos] = useState<CSSProperties>()

  return (
    <>
      <button
        type="button"
        className="icon-button info-button"
        popoverTarget={id}
        aria-label={label}
        title={label}
        onClick={(e) => {
          // Debajo del botón, sin salirse de la pantalla por la derecha.
          const r = e.currentTarget.getBoundingClientRect()
          const width = Math.min(520, window.innerWidth - 16)
          const left = Math.max(8, Math.min(r.left, window.innerWidth - 8 - width))
          setPos({ top: r.bottom + 6, left, width })
        }}
      >
        <Icon name="info" />
      </button>
      <div id={id} popover="auto" className="info-popover" style={pos}>
        <p>{text}</p>
      </div>
    </>
  )
}
