// Vista en columnas (como el Finder de macOS):
// - cada columna muestra las opciones que hay en una bifurcación,
// - cada opción es un "tramo": las jugadas seguidas hasta la siguiente bifurcación
//   (o hasta el final de la variante),
// - al elegir una opción aparece a su derecha la columna con lo que viene después.

import type { OpeningNode } from './tree'

export type Segment = {
  /** Jugadas del tramo, en orden. */
  nodes: OpeningNode[]
  start: OpeningNode
  /** Último nodo: una bifurcación o el final de una variante. */
  end: OpeningNode
  /** Nombre a mostrar, si el tramo tiene alguno. */
  title?: string
  /** Cuántas variantes salen de aquí (1 si es un final). */
  variants: number
}

export type Column = {
  /** Jugada tras la que se elige (null en la primera columna). */
  after: OpeningNode | null
  items: Segment[]
  /** Índice de la opción que está en el camino elegido, o null si aún no se ha elegido. */
  active: number | null
}

/** Cuántas variantes (finales) hay a partir de `node`. */
export function countVariants(node: OpeningNode): number {
  if (node.children.length === 0) return 1
  return node.children.reduce((sum, c) => sum + countVariants(c), 0)
}

/** Tramo que empieza en `start`: sigue mientras haya una única continuación. */
export function segmentFrom(start: OpeningNode): Segment {
  const nodes = [start]
  let end = start
  while (end.children.length === 1 && end.children[0] !== undefined) {
    end = end.children[0]
    nodes.push(end)
  }
  // El nombre de la variante que empieza aquí; si no, el último nombre del tramo.
  const title =
    nodes.find((n) => n.lineName !== undefined)?.lineName ??
    [...nodes].reverse().find((n) => n.name !== undefined)?.name
  return {
    nodes,
    start,
    end,
    variants: countVariants(end),
    ...(title !== undefined && { title }),
  }
}

/** Columnas a mostrar para la posición elegida. */
export function buildColumns(root: OpeningNode, selected: OpeningNode): Column[] {
  const onPath = new Set<string>()
  for (let n: OpeningNode | null = selected; n !== null; n = n.parent) onPath.add(n.id)

  const columns: Column[] = []
  let after: OpeningNode | null = null
  let starts = [root]
  for (;;) {
    const items = starts.map(segmentFrom)
    const index = items.findIndex((s) => onPath.has(s.start.id))
    columns.push({ after, items, active: index >= 0 ? index : null })
    const chosen = items[index]
    // Se para si aún no se ha elegido nada aquí o si el tramo elegido es un final.
    if (chosen === undefined || chosen.end.children.length === 0) break
    after = chosen.end
    starts = chosen.end.children
  }
  return columns
}
