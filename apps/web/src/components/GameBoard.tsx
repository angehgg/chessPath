// T5.3 — Conecta el tablero (que solo dibuja) con el store (que guarda el estado).

import { currentPosition, findKing, getRules, lastEntry } from '@chesspath/engine'
import { useMemo } from 'react'
import { type GameStore, localGame, useGame } from '../store/gameStore'
import { type Arrow, Board, type MoveMarker } from './Board'

const RESULT_TEXT = {
  checkmate: (loser: string) => `Jaque mate: ganan las ${loser === 'w' ? 'negras' : 'blancas'}`,
  stalemate: () => 'Tablas por ahogado',
}

type GameBoardProps = {
  /** De qué partida leer (por defecto, la partida local). */
  store?: GameStore
  /** false = el tablero no responde (p. ej. mientras piensa Stockfish). */
  canMove?: boolean
  /** Marcador de la categoría de la jugada vista (revisión de la partida). */
  marker?: MoveMarker | null
  /** Flechas encima del tablero (p. ej. la mejor jugada). */
  arrows?: readonly Arrow[]
}

export function GameBoard({
  store = localGame,
  canMove = true,
  marker = null,
  arrows,
}: GameBoardProps) {
  const game = useGame(store, (s) => s.game)
  const rulesId = useGame(store, (s) => s.rulesId)
  const flipped = useGame(store, (s) => s.flipped)
  const selected = useGame(store, (s) => s.selected)
  const pressSquare = useGame(store, (s) => s.pressSquare)
  const releaseSquare = useGame(store, (s) => s.releaseSquare)

  const position = currentPosition(game)
  const rules = getRules(rulesId)
  const status = rules.status(position)

  // `useMemo` evita recalcular si no ha cambiado nada de lo que depende.
  const targets = useMemo(() => {
    // En modo libre todas las casillas valen: no tiene sentido marcar 63 puntos.
    if (selected === null || rulesId === 'free') return new Set<number>()
    return new Set(rules.movesFrom(position, selected).map((m) => m.to))
  }, [rules, rulesId, position, selected])

  let message: string
  if (rulesId === 'free') message = 'Modo libre: mueve cualquier pieza a cualquier casilla'
  else if (status.result === 'checkmate') message = RESULT_TEXT.checkmate(position.turn)
  else if (status.result === 'stalemate') message = RESULT_TEXT.stalemate()
  else
    message = `Juegan las ${position.turn === 'w' ? 'blancas' : 'negras'}${status.inCheck ? ' · ¡Jaque!' : ''}`

  return (
    <>
      <Board
        position={position}
        flipped={flipped}
        selected={canMove ? selected : null}
        targets={targets}
        lastMove={lastEntry(game)?.move ?? null}
        checkSquare={status.inCheck ? findKing(position, position.turn) : null}
        onPress={canMove ? pressSquare : undefined}
        onRelease={canMove ? releaseSquare : undefined}
        marker={marker}
        arrows={arrows}
      />
      <p className="status" role="status">
        {message}
      </p>
    </>
  )
}
