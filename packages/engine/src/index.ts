// API pública del motor. La web solo debe importar desde aquí.

export type * from './types'

export { applyMove, capturedPiece, isEnPassant } from './apply'
export { isSquareAttacked } from './attacks'
export { parseFen, pieceFromChar, pieceToChar, START_FEN, toFen } from './fen'
export {
  canGoBack,
  canGoForward,
  currentPosition,
  type Game,
  goBack,
  goForward,
  goTo,
  goToEnd,
  goToStart,
  type HistoryEntry,
  lastEntry,
  newGame,
  playMove,
} from './game'
export { isInCheck, isLegalMove, legalMoves, legalMovesFrom, sameMove } from './legal'
export {
  type CapturedPieces,
  capturedPieces,
  material,
  type Material,
  PIECE_VALUES,
} from './material'
export { castleSideOf, PROMOTION_TYPES } from './movegen'
export {
  gameFromPgn,
  type ImportedGame,
  type ParsedLine,
  parsePgn,
  pgnHeaders,
  pgnToSanList,
} from './pgn'
export { perft } from './perft'
export { emptyPosition, findKing, initialPosition, opponent, pieceAt } from './position'
export { FreeRules, getRules, type Ruleset, type RulesetId, StandardRules } from './rules'
export { freeMoveNotation, moveToSan, sanToMove } from './san'
export {
  fileOf,
  isValidSquare,
  makeSquare,
  offsetSquare,
  rankOf,
  squareFromName,
  squareName,
} from './square'
export { gameStatus } from './status'
export {
  compareKeys,
  enPassantHashFile,
  hashPosition,
  keyToHex,
  sameKey,
  updateHash,
  type ZobristKey,
} from './zobrist'
