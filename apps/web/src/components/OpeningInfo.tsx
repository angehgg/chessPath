// Bloque del panel con la apertura detectada en la posición que se ve:
//   C78 · Ruy Lopez: Morphy Defense, Normal Variation
//   En teoría · Fuera de teoría desde 6…d6 · De vuelta en teoría por transposición (8.Bb3)
//   Teoría: b5 (+0.3) · Jugado: d6 (+0.5)          ← solo fuera de teoría
//
// Altura fija (tres líneas): no mueve el resto del panel al cambiar de texto.
// Las evaluaciones son opcionales: las da quien tenga Stockfish (partida contra
// Stockfish); en la partida local solo se ven las jugadas.

import { type HistoryEntry, type Position, toFen } from '@chesspath/engine'
import { formatScore, whiteScore } from '../analysis/score'
import type { EvalCache } from '../analysis/useLiveEval'
import {
  type Deviation,
  moveLabel,
  type OpeningDetection,
} from '../openings/db/useOpeningDetection'

type Props = {
  opening: OpeningDetection | null
  history: readonly HistoryEntry[]
  cursor: number
  deviation: Deviation | null
  /** Evaluaciones de Stockfish por FEN, para comparar la jugada con la teoría. */
  evals?: EvalCache
}

export function OpeningInfo({ opening, history, cursor, deviation, evals }: Props) {
  if (opening === null) return <div className="opening-info" aria-hidden="true" />

  const info = opening.detection.plies[cursor]
  if (!info) {
    // Más allá de lo detectado: jugadas en modo libre.
    return (
      <div className="opening-info">
        <p className="opening-status">Modo libre: sin detección de aperturas.</p>
      </div>
    )
  }

  const label = (ply: number) => moveLabel(ply, history[ply - 1]?.san ?? '')
  const name = info.opening
    ? `${info.opening.eco} · ${info.opening.name}`
    : 'Sin apertura reconocida'

  let status: string
  let tone: 'book' | 'out' | 'back'
  if (cursor === 0) {
    status = 'Posición inicial'
    tone = 'book'
  } else if (info.inTheory && info.reenteredAt !== null) {
    status = `De vuelta en teoría por transposición (${label(info.reenteredAt)})`
    tone = 'back'
  } else if (info.inTheory) {
    status = 'En teoría'
    tone = 'book'
  } else {
    status = `Fuera de teoría desde ${label(info.outSince!)}`
    tone = 'out'
  }

  /** Evaluación (desde las blancas) de una posición, si Stockfish ya la tiene. */
  function evalText(pos: Position): string {
    const score = evals?.get(toFen(pos))?.score
    return score ? ` (${formatScore(whiteScore(score, pos.turn))})` : ''
  }

  return (
    <div className="opening-info">
      <p className="opening-name" title={name}>
        {name}
      </p>
      <p className={`opening-status ${tone}`}>{status}</p>
      {deviation && (
        <p className="opening-deviation">
          {deviation.book.length === 0 ? (
            'Aquí se acababa la teoría.'
          ) : (
            <>
              Teoría:{' '}
              {deviation.book.map((b, i) => (
                <span key={b.san}>
                  {i > 0 && ', '}
                  <strong>{b.san}</strong>
                  {evalText(b.position)}
                </span>
              ))}{' '}
              · Jugado: <strong>{deviation.played.san}</strong>
              {evalText(deviation.played.position)}
            </>
          )}
        </p>
      )}
    </div>
  )
}
