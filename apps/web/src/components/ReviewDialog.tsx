// Ventana del final de la partida contra Stockfish: mientras se analiza, el progreso;
// después, la precisión de cada bando y cuántas jugadas hubo de cada categoría.
//
// Igual que EndOfLineDialog: <dialog> con `showModal()`, se cierra con «Cerrar» o Esc.

import type { Color } from '@chesspath/engine'
import { useEffect, useRef } from 'react'
import { CATEGORIES, CATEGORY_ORDER, summarize } from '../analysis/review'
import type { ReviewState } from '../analysis/useGameReview'

type Props = {
  /** Cómo acabó la partida, p. ej. «Jaque mate: ganan las blancas». */
  result: string
  review: ReviewState
  /** Con qué color jugó la persona. */
  human: Color
  /** Títulos de las columnas: el bando `human` y el otro. Por defecto «Tú» y «Stockfish». */
  labels?: readonly [string, string]
  /** «Revisar la partida»: cerrar y recorrer las jugadas con sus marcadores. */
  onReview: () => void
  onClose: () => void
}

export function ReviewDialog({
  result,
  review,
  human,
  labels = ['Tú', 'Stockfish'],
  onReview,
  onClose,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  // Se abre al montar (sin limpieza: ver el comentario en EndOfLineDialog.tsx).
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  // Cuando el análisis termina, el foco pasa a «Revisar la partida» (antes estaba
  // desactivado y `showModal()` lo había dejado en «Cerrar»: un Enter la cerraría).
  const ready = review.status === 'done'
  useEffect(() => {
    if (ready) ref.current?.querySelector<HTMLButtonElement>('.btn-primary')?.focus()
  }, [ready])

  const engine: Color = human === 'w' ? 'b' : 'w'

  return (
    <dialog ref={ref} className="end-dialog" aria-labelledby="review-title" onClose={onClose}>
      <div className="end-dialog-body">
        <p className="end-dialog-kicker">Fin de la partida</p>
        <h2 id="review-title">{result}</h2>

        {review.status === 'running' && (
          <div className="review-progress">
            <p className="hint">
              Stockfish está analizando las jugadas… ({review.done} de {review.total})
            </p>
            <div
              className="progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={review.total}
              aria-valuenow={review.done}
            >
              <div
                className="progress-bar"
                style={{ width: `${(review.done / review.total) * 100}%` }}
              />
            </div>
          </div>
        )}

        {review.status === 'error' && (
          <p className="hint">No se ha podido analizar la partida: Stockfish no responde.</p>
        )}

        {review.status === 'idle' && <p className="hint">Esperando a que cargue el motor…</p>}

        {review.status === 'done' && (
          <SummaryTable review={review} human={human} engine={engine} labels={labels} />
        )}

        <div className="end-dialog-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cerrar
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onReview}
            disabled={review.status !== 'done'}
          >
            Revisar la partida
          </button>
        </div>
      </div>
    </dialog>
  )
}

function SummaryTable({
  review,
  human,
  engine,
  labels,
}: {
  review: Extract<ReviewState, { status: 'done' }>
  human: Color
  engine: Color
  labels: readonly [string, string]
}) {
  const you = summarize(review.moves, human)
  const sf = summarize(review.moves, engine)
  const pct = (n: number | null) => (n === null ? '—' : `${Math.round(n)} %`)
  // Solo las categorías que aparecen en la partida (la teoría, si la hubo, al final).
  const rows = CATEGORY_ORDER.filter((c) => you.counts[c] + sf.counts[c] > 0)

  return (
    <table className="review-table">
      <thead>
        <tr>
          <th />
          <th>{labels[0]}</th>
          <th>{labels[1]}</th>
        </tr>
      </thead>
      <tbody>
        <tr className="review-accuracy">
          <th scope="row">Precisión</th>
          <td>{pct(you.accuracy)}</td>
          <td>{pct(sf.accuracy)}</td>
        </tr>
        {rows.map((c) => (
          <tr key={c}>
            <th scope="row">
              <span className="review-symbol" style={{ background: CATEGORIES[c].color }}>
                {CATEGORIES[c].symbol}
              </span>
              {CATEGORIES[c].name}
            </th>
            <td>{you.counts[c]}</td>
            <td>{sf.counts[c]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
