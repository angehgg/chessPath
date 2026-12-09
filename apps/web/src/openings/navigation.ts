// Moverse por el árbol con el teclado o con los botones ◀ ▶ del panel.
//
// - Arriba/abajo: jugada anterior/siguiente de la línea.
// - Izquierda/derecha: otra jugada alternativa desde la misma posición, en el orden
//   en que se ven en pantalla (por columna).
//
// "Rastro": si bajas por una rama y luego subes, al volver a bajar se sigue por
// donde venías (no por la línea principal). El rastro es la posición más profunda
// a la que llegaste por ese camino.

import type { OpeningNode } from './tree'

/** ¿`a` es `b` o está en el camino desde el inicio hasta `b`? */
export function isOnPathTo(a: OpeningNode, b: OpeningNode): boolean {
  for (let n: OpeningNode | null = b; n !== null; n = n.parent) if (n === a) return true
  return false
}

/** Rastro nuevo tras elegir `node`: se conserva si `node` está en el camino hacia él. */
export function nextTrail(trail: OpeningNode, node: OpeningNode): OpeningNode {
  return isOnPathTo(node, trail) ? trail : node
}

/** Jugada siguiente: hacia el rastro si vamos por su camino; si no, la principal. */
export function nextMove(node: OpeningNode, trail: OpeningNode): OpeningNode | null {
  const towardTrail = node.children.find((c) => isOnPathTo(c, trail))
  return towardTrail ?? node.children[0] ?? null
}

/** Final de la línea que sigue `nextMove` (la posición más profunda). */
export function lineEnd(node: OpeningNode, trail: OpeningNode): OpeningNode {
  let n = node
  for (let next = nextMove(n, trail); next !== null; next = nextMove(n, trail)) n = next
  return n
}

/**
 * Alternativa vecina de `node` hacia la izquierda (−1) o la derecha (+1), según la
 * columna en la que se dibuja cada una. `null` si no hay más hacia ese lado.
 */
export function neighborAlternative(
  node: OpeningNode,
  dir: 1 | -1,
  columnOf: (n: OpeningNode) => number,
): OpeningNode | null {
  if (node.parent === null) return null
  const ordered = [...node.parent.children].sort((a, b) => columnOf(a) - columnOf(b))
  return ordered[ordered.indexOf(node) + dir] ?? null
}
