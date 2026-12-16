// Ventana de opciones de la partida contra Stockfish (en el escritorio se abre con el
// engranaje; en el móvil, la lista va en la hoja «Opciones»).
// Cada opción es una casilla de verificación; los cambios se aplican al momento.
// Mismo patrón que ReviewDialog: <dialog> con `showModal()`, se cierra con Esc o la ✕.

import { useEffect, useRef } from 'react'
import type { VsSettings } from '../stockfish/vsSettings'
import { Icon } from './Icon'

/** Las opciones, en el orden en que salen, con su explicación. */
const OPTIONS: { key: keyof VsSettings; label: string; help: string }[] = [
  {
    key: 'allowTakeback',
    label: 'Permitir deshacer jugadas',
    help: 'Vuelve a una jugada anterior y juega otra. Si lo quitas, puedes mirar las jugadas pasadas, pero solo se juega desde la última.',
  },
  {
    key: 'evalBar',
    label: 'Barra de evaluación',
    help: 'Junto al tablero: cuanto más blanca, mejor van las blancas.',
  },
  {
    key: 'liveReview',
    label: 'Verificar jugadas en tiempo real',
    help: 'Tras cada jugada, Stockfish la juzga (mejor, buena, imprecisión, error…) y, si había algo mejor, lo marca con una flecha verde.',
  },
  {
    key: 'showBest',
    label: 'Mostrar mejores jugadas',
    help: 'Stockfish sugiere la mejor jugada de la posición del tablero (flecha azul) y su evaluación.',
  },
]

type ListProps = {
  settings: VsSettings
  onChange: <K extends keyof VsSettings>(key: K, value: VsSettings[K]) => void
}

type Props = ListProps & { onClose: () => void }

/** Las casillas de las opciones (en la ventana o en la hoja del móvil). */
export function OptionsList({ settings, onChange }: ListProps) {
  return (
    <ul className="options-list">
      {OPTIONS.map((o) => (
        <li key={o.key}>
          <label className="option">
            <input
              type="checkbox"
              checked={settings[o.key]}
              onChange={(e) => onChange(o.key, e.target.checked)}
            />
            <span>
              <span className="option-label">{o.label}</span>
              <span className="hint option-help">{o.help}</span>
            </span>
          </label>
        </li>
      ))}
    </ul>
  )
}

export function OptionsDialog({ settings, onChange, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog ref={ref} className="end-dialog" aria-labelledby="options-title" onClose={onClose}>
      <div className="end-dialog-body">
        <header className="dialog-header">
          <h2 id="options-title">Opciones de la partida</h2>
          <button
            type="button"
            className="icon-button"
            onClick={() => ref.current?.close()}
            aria-label="Cerrar"
            title="Cerrar"
          >
            <Icon name="close" />
          </button>
        </header>
        <OptionsList settings={settings} onChange={onChange} />
        <div className="end-dialog-actions">
          <button type="button" className="btn btn-primary" onClick={() => ref.current?.close()}>
            Hecho
          </button>
        </div>
      </div>
    </dialog>
  )
}
