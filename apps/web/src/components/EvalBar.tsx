// Barra de evaluación: la parte blanca crece cuanto mejor están las blancas.
// Usa la misma curva «% de ganar» que el análisis de la partida (review.ts), así un
// peón de ventaja se nota pero no llena la barra.

import { winPercent } from '../analysis/review'
import { formatScore } from '../analysis/score'
import type { Score } from '../stockfish/parse'

/**
 * `score`: desde las blancas, o `null` si aún no hay evaluación (barra al 50 %).
 * `flipped`: con el tablero girado, las blancas están arriba, y la barra también.
 */
export function EvalBar({
  score,
  flipped,
  text,
}: {
  score: Score | null
  flipped: boolean
  /** Texto en lugar de la cifra (p. ej. «1-0» si la partida acabó). */
  text?: string
}) {
  const white = score ? winPercent(score) : 50
  const label = text ?? (score ? formatScore(score) : '…')
  return (
    <div
      className={`eval-bar${flipped ? ' flipped' : ''}`}
      role="meter"
      aria-label="Evaluación"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(white)}
      aria-valuetext={label}
    >
      <div className="eval-bar-white" style={{ height: `${white}%` }} />
      <span className={`eval-bar-label${white >= 50 ? ' on-white' : ''}`}>{label}</span>
    </div>
  )
}
