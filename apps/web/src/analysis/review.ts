// Evaluador de partidas: clasifica cada jugada comparándola con lo que dice Stockfish.
//
// Idea general:
// 1. Stockfish evalúa cada posición de la partida (lo hace useGameReview.ts).
// 2. La evaluación (centipeones o mate) se convierte en PROBABILIDAD DE GANAR (0–100 %).
//    Así, perder 3 peones cuando vas +10 apenas cuenta, y cuando vas igualado, mucho.
// 3. Lo que empeora tu probabilidad de ganar con una jugada es su «pérdida».
//    Según la pérdida, la jugada es excelente, buena, imprecisión, error...
//
// Las fórmulas siguen la idea pública que explica lichess (lichess.org/page/accuracy),
// escritas aquí desde cero. Nombres, umbrales y símbolos son propios de chessPath.
// Todo son funciones puras: sin React y sin Stockfish (se pueden testear).

import {
  type Color,
  getRules,
  type HistoryEntry,
  legalMoves,
  moveToSan,
  type Position,
} from '@chesspath/engine'
import type { Score } from '../stockfish/parse'
import { moveToUci, uciToMove } from '../stockfish/uci'

/** Categorías de jugada, de mejor a peor (más «teoría», que no se evalúa). */
export type Category = 'book' | 'best' | 'excellent' | 'good' | 'inaccuracy' | 'mistake' | 'blunder'

/** Nombre, símbolo y color de cada categoría (para el tablero, la lista y el resumen). */
export const CATEGORIES: Record<Category, { name: string; symbol: string; color: string }> = {
  book: { name: 'Teoría', symbol: 'T', color: '#a47148' },
  best: { name: 'Mejor jugada', symbol: '★', color: '#15803d' },
  excellent: { name: 'Excelente', symbol: '!', color: '#22a35a' },
  good: { name: 'Buena', symbol: '✓', color: '#6b8fa3' },
  inaccuracy: { name: 'Imprecisión', symbol: '?!', color: '#d4a106' },
  mistake: { name: 'Error', symbol: '?', color: '#ea7317' },
  blunder: { name: 'Error grave', symbol: '??', color: '#dc2626' },
}

/** Orden para mostrarlas (resumen, leyendas). */
export const CATEGORY_ORDER: readonly Category[] = [
  'best',
  'excellent',
  'good',
  'inaccuracy',
  'mistake',
  'blunder',
  'book',
]

/**
 * Pérdida máxima (en puntos de % de ganar) de cada categoría. Una jugada es de la
 * primera categoría cuyo límite no supera. Por encima del último: error grave.
 */
const LIMITS: readonly [Category, number][] = [
  ['excellent', 2],
  ['good', 10],
  ['inaccuracy', 20],
  ['mistake', 30],
]

/** Lo que dice Stockfish de una posición. `score`: desde el bando AL QUE LE TOCA. */
export type PositionEval = { score: Score | null; bestMove: string | null }

/** Coeficiente de la curva centipeones → % de ganar (el que publica lichess). */
const WIN_CURVE = 0.00368208

/**
 * Probabilidad de ganar (0–100) del bando al que le toca, según la evaluación.
 * Curva en S: 0 cp → 50 %, +100 cp → ~59 %, +300 cp → ~75 %, mate → 100 %.
 */
export function winPercent(score: Score): number {
  if (score.kind === 'mate') {
    // mate > 0: das mate tú; mate ≤ 0: te lo dan (0 = ya estás en mate).
    return score.value > 0 ? 100 : 0
  }
  return 50 + 50 * (2 / (1 + Math.exp(-WIN_CURVE * score.value)) - 1)
}

/**
 * Precisión de una jugada (0–100) según lo que perdió. 0 de pérdida → 100;
 * cae deprisa: 10 puntos de pérdida → ~64; 30 → ~24.
 */
export function moveAccuracy(loss: number): number {
  const raw = 103.1668 * Math.exp(-0.04354 * loss) - 3.1669
  return Math.max(0, Math.min(100, raw))
}

/** Categoría de una jugada que no es de teoría. */
export function classify(loss: number, isBest: boolean): Category {
  if (isBest) return 'best'
  for (const [category, limit] of LIMITS) if (loss < limit) return category
  return 'blunder'
}

export type MoveReview = {
  /** Índice en el historial (0 = la primera jugada de la partida). */
  index: number
  san: string
  /** Quién la jugó. */
  color: Color
  category: Category
  /** Puntos de % de ganar que se perdieron (0 si es teoría). */
  loss: number
  /** Precisión (0–100), o `null` si es teoría. */
  accuracy: number | null
  /** Lo que habría jugado Stockfish: en SAN y la jugada (para dibujar la flecha). */
  best: { san: string; uci: string } | null
  /** % de ganar de las BLANCAS después de la jugada (para una gráfica, por ejemplo). */
  whiteWinAfter: number | null
}

/**
 * % de ganar del bando al que le toca en `pos`. Si Stockfish no da evaluación
 * (posición final), la deducimos: en mate pierde el que mueve; ahogado = tablas.
 */
function sideToMoveWin(pos: Position, ev: PositionEval | null): number | null {
  const status = getRules('standard').status(pos)
  if (status.result === 'checkmate') return 0
  if (status.result === 'stalemate') return 50
  return ev?.score ? winPercent(ev.score) : null
}

/**
 * Clasifica las jugadas de una partida.
 * - `initial`: posición inicial; `history`: las jugadas.
 * - `evals[i]`: evaluación de la posición tras `i` jugadas (0 = la inicial).
 *   Puede faltar (`null`) en las posiciones de teoría, que no hace falta analizar.
 * - `bookPlies`: cuántas jugadas del principio son teoría.
 */
export function reviewMoves(
  initial: Position,
  history: readonly HistoryEntry[],
  evals: readonly (PositionEval | null)[],
  bookPlies = 0,
): MoveReview[] {
  return history.map((entry, i) => {
    const before = i === 0 ? initial : history[i - 1]!.position
    const after = entry.position
    const color = before.turn
    const base = { index: i, san: entry.san, color }

    if (i < bookPlies) {
      return { ...base, category: 'book', loss: 0, accuracy: null, best: null, whiteWinAfter: null }
    }

    const evBefore = evals[i] ?? null
    const winBefore = sideToMoveWin(before, evBefore)
    // Después de la jugada le toca al rival: su % de ganar, visto desde el que movió.
    const rivalWin = sideToMoveWin(after, evals[i + 1] ?? null)
    const winAfter = rivalWin === null ? null : 100 - rivalWin
    const loss = winBefore === null || winAfter === null ? 0 : Math.max(0, winBefore - winAfter)

    const bestUci = evBefore?.bestMove ?? null
    const bestMove = bestUci === null ? null : uciToMove(before, bestUci)
    // «Mejor jugada»: la misma que Stockfish, o la única legal.
    const isBest = moveToUci(entry.move) === bestUci || legalMoves(before).length === 1

    return {
      ...base,
      category: classify(loss, isBest),
      loss,
      accuracy: moveAccuracy(loss),
      best: bestMove && bestUci ? { san: moveToSan(before, bestMove), uci: bestUci } : null,
      whiteWinAfter: winAfter === null ? null : color === 'w' ? winAfter : 100 - winAfter,
    }
  })
}

export type Summary = {
  /** Precisión media de las jugadas (sin teoría), o `null` si no hay ninguna. */
  accuracy: number | null
  /** Cuántas jugadas de cada categoría. */
  counts: Record<Category, number>
}

/** Resumen de las jugadas de un bando. */
export function summarize(moves: readonly MoveReview[], color: Color): Summary {
  const counts = Object.fromEntries(CATEGORY_ORDER.map((c) => [c, 0])) as Record<Category, number>
  const accuracies: number[] = []
  for (const m of moves) {
    if (m.color !== color) continue
    counts[m.category]++
    if (m.accuracy !== null) accuracies.push(m.accuracy)
  }
  const accuracy =
    accuracies.length === 0 ? null : accuracies.reduce((a, b) => a + b, 0) / accuracies.length
  return { accuracy, counts }
}
