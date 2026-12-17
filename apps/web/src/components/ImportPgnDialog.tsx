// Ventana «Importar partida»: pegas el PGN (o eliges un archivo .pgn) que exportan
// lichess y chess.com, y la partida se carga en el tablero.
//
// - lichess: en la partida, «Compartir y exportar» → «PGN» (o descargar el .pgn).
// - chess.com: en la partida, «Compartir» → «PGN» → copiar o descargar.
//
// Quién convierte el texto en partida es el motor (`gameFromPgn`); aquí solo se
// pide el texto, se enseñan los errores y se avisa con `onImport` si todo fue bien.
// Mismo patrón que OptionsDialog: <dialog> con `showModal()`, se cierra con Esc o la ✕.

import { gameFromPgn, type ImportedGame } from '@chesspath/engine'
import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

type Props = {
  /** Se llama con la partida ya validada; la ventana se cierra sola después. */
  onImport: (imported: ImportedGame) => void
  onClose: () => void
}

export function ImportPgnDialog({ onImport, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  function handleImport() {
    try {
      const imported = gameFromPgn(text)
      onImport(imported)
      ref.current?.close()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  // Al elegir un archivo, su contenido va al cuadro de texto (y se puede revisar).
  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setText(await file.text())
    setError(null)
    e.target.value = '' // para poder volver a elegir el mismo archivo
  }

  return (
    <dialog ref={ref} className="end-dialog" aria-labelledby="import-title" onClose={onClose}>
      <div className="end-dialog-body">
        <header className="dialog-header">
          <h2 id="import-title">Importar partida</h2>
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
        <p className="hint">
          Pega el PGN de una partida de lichess o chess.com (en la partida: «Compartir» → «PGN») o
          elige un archivo .pgn.
        </p>
        <textarea
          className="pgn-input"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setError(null)
          }}
          placeholder={'[Event "..."]\n\n1. e4 e5 2. Nf3 Nc6 ...'}
          spellCheck={false}
          rows={10}
          aria-label="PGN de la partida"
        />
        {error !== null && (
          <p className="pgn-error" role="alert">
            {error}
          </p>
        )}
        <div className="end-dialog-actions">
          {/* El <input type="file"> va oculto: lo abre el botón (así tiene el estilo de los demás). */}
          <input
            ref={fileRef}
            type="file"
            accept=".pgn,.txt,text/plain"
            onChange={handleFile}
            hidden
          />
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
            Elegir archivo…
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleImport}
            disabled={text.trim() === ''}
          >
            Importar
          </button>
        </div>
      </div>
    </dialog>
  )
}
