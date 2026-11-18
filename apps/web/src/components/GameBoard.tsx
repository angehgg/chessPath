// T5.3 — Conecta el tablero (que solo dibuja) con el store (que guarda el estado).

import { currentPosition, findKing, getRules, lastEntry } from '@chesspath/engine'
import { useMemo } from 'react'
import { useGameStore } from '../store/gameStore'
import { Board } from './Board'

const RESULT_TEXT = {
  checkmate: (loser: string) => `Jaque mate: ganan las ${loser === 'w' ? 'negras' : 'blancas'}`,
  stalemate: () => 'Tablas por ahogado',
}

export function GameBoard() {
  const game = useGameStore((s) => s.game)
  const rulesId = useGameStore((s) => s.rulesId)
  const flipped = useGameStore((s) => s.flipped)
  const selected = useGameStore((s) => s.selected)
  const pressSquare = useGameStore((s) => s.pressSquare)
  const releaseSquare = useGameStore((s) => s.releaseSquare)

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
        selected={selected}
        targets={targets}
        lastMove={lastEntry(game)?.move ?? null}
        checkSquare={status.inCheck ? findKing(position, position.turn) : null}
        onPress={pressSquare}
        onRelease={releaseSquare}
      />
      <p className="status" role="status">
        {message}
      </p>
    </>
  )
}
