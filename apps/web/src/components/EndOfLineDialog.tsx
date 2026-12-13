// Ventana que aparece al llegar al final de una variante. Dos pasos:
// 1) «Apertura completada»: el plan típico y las opciones empezar de nuevo o jugar
//    contra la máquina desde ahí;
// 2) si eliges jugar, el selector de dificultad de Stockfish.
// Con `levelOnly` se abre directamente en el paso 2: así se usa también para jugar
// contra la máquina desde cualquier posición de la práctica.
//
// Usa el elemento <dialog> del navegador con `showModal()`: oscurece el fondo,
// atrapa el foco dentro de la ventana y se cierra con Esc, sin código extra.

import type { Color } from '@chesspath/engine'
import { useEffect, useRef, useState } from 'react'
import { DEFAULT_LEVEL } from '../stockfish/session'
import { LevelPicker } from './VsStockfish'

type Props = {
  lineName: string
  plan?: string
  side: Color
  /** Se pulsa «Jugar»; `level` es el índice en `LEVELS`. */
  onPlay: (level: number) => void
  /** Se pulsa «Empezar de nuevo». */
  onRestart: () => void
  /** Se cierra (botón «Cerrar» o Esc). */
  onClose: () => void
  /** Paso con el que se abre (por defecto, «Apertura completada»). */
  initialStep?: Step
  /**
   * Solo el selector de dificultad (sin el paso «Apertura completada»): para jugar
   * desde una posición cualquiera, no solo desde el final de una variante.
   * Entonces «← Volver» pasa a ser «Cancelar» y cierra la ventana.
   */
  levelOnly?: boolean
  /** Texto bajo «Elige la dificultad». Por defecto: «Desde el final de la …». */
  levelHint?: string
}

type Step = 'done' | 'level'

export function EndOfLineDialog({
  lineName,
  plan,
  side,
  onPlay,
  onRestart,
  onClose,
  initialStep = 'done',
  levelOnly = false,
  levelHint,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [level, setLevel] = useState(DEFAULT_LEVEL)
  // Dos pasos: 'done' (apertura terminada) → 'level' (elegir dificultad).
  const [step, setStep] = useState<Step>(levelOnly ? 'level' : initialStep)

  // Se abre al montar. El componente se monta solo cuando hay que mostrarlo.
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) {
      dialog.showModal()
      // `showModal()` pone el foco en el primer botón («Cerrar»), y un Enter la cerraría.
      // Lo llevamos al botón principal. (`autoFocus` de React no sirve con <dialog>.)
      dialog.querySelector<HTMLButtonElement>('.btn-primary')?.focus()
    }
    // Sin limpieza a propósito: al desmontar, React quita el <dialog> de la página y
    // eso ya lo cierra. Llamar a `close()` aquí dispararía el evento `close` (y con él
    // `onClose`) más tarde: en desarrollo, StrictMode monta-desmonta-monta, y ese
    // evento retrasado cerraba la ventana nada más abrirse.
  }, [])

  return (
    <dialog
      ref={ref}
      className="end-dialog"
      aria-labelledby="end-dialog-title"
      // Solo se cierra con «Cerrar» o Esc. (Antes también con un clic fuera, pero un
      // clic en el tablero justo al aparecer la cerraba sin querer.)
      onClose={onClose}
    >
      {step === 'done' ? (
        // Paso 1: has terminado la apertura. ¿Repetir o jugar contra la máquina?
        <div className="end-dialog-body">
          <p className="end-dialog-kicker">¡Apertura completada!</p>
          <h2 id="end-dialog-title">{lineName}</h2>
          <p className="hint">
            Has llegado al final de la teoría de esta variante. Puedes repetirla o seguir jugando
            desde aquí contra Stockfish con {side === 'w' ? 'blancas' : 'negras'}.
          </p>
          {plan && (
            <>
              <h3>Y ahora, ¿qué?</h3>
              <p className="end-dialog-plan">{plan}</p>
            </>
          )}

          <div className="end-dialog-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cerrar
            </button>
            <button type="button" className="btn" onClick={onRestart}>
              Empezar de nuevo
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setStep('level')
                // Tras pintar el paso 2, el foco va a «Jugar».
                setTimeout(() =>
                  ref.current?.querySelector<HTMLButtonElement>('.btn-primary')?.focus(),
                )
              }}
            >
              Jugar contra la máquina desde aquí
            </button>
          </div>
        </div>
      ) : (
        // Paso 2: elegir la dificultad de Stockfish.
        <div className="end-dialog-body">
          <p className="end-dialog-kicker">Jugar contra Stockfish</p>
          <h2 id="end-dialog-title">Elige la dificultad</h2>
          <p className="hint">
            {levelHint ??
              `Desde el final de la ${lineName}, con ${side === 'w' ? 'blancas' : 'negras'}.`}
          </p>
          <LevelPicker value={level} onChange={setLevel} />

          <div className="end-dialog-actions">
            {levelOnly ? (
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Cancelar
              </button>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={() => setStep('done')}>
                ← Volver
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={() => onPlay(level)}>
              Jugar
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
