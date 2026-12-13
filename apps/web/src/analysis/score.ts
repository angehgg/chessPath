// Utilidades para mostrar una evaluación de Stockfish.

import type { Color } from '@chesspath/engine'
import type { Score } from '../stockfish/parse'

/** Pasa una evaluación «desde el bando al que le toca» a «desde las blancas». */
export function whiteScore(score: Score, turn: Color): Score {
  return turn === 'w' ? score : { kind: score.kind, value: -score.value }
}

/** Texto corto de una evaluación desde las blancas: «+0.4», «−1.2», «M3», «−M2». */
export function formatScore(score: Score): string {
  const sign = score.value < 0 ? '−' : score.kind === 'cp' ? '+' : ''
  const abs = Math.abs(score.value)
  return score.kind === 'mate' ? `${sign}M${abs}` : `${sign}${(abs / 100).toFixed(1)}`
}
