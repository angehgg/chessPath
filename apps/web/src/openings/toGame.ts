// Convierte el camino hasta una posición del árbol en una partida del motor, para
// seguir jugando desde ahí (p. ej. contra Stockfish al acabar una variante).
// Las jugadas de la variante quedan en el historial: se pueden rebobinar.

import { type Game, getRules, newGame, playMove } from '@chesspath/engine'
import { type OpeningNode, pathTo } from './tree'

export function gameFromNode(node: OpeningNode): Game {
  const rules = getRules('standard')
  let game = newGame()
  for (const step of pathTo(node)) {
    // `move` solo es null en la raíz, y `pathTo` no la incluye.
    const next = step.move && playMove(game, step.move, rules)
    if (!next) throw new Error(`Jugada imposible en '${step.id}'`)
    game = next
  }
  return game
}
