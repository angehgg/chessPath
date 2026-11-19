// Disposición del árbol en una cuadrícula:
// - fila = número de media jugada (el tiempo avanza hacia abajo),
// - columna = cada final de variante ocupa una columna nueva; un nodo con hijos
//   se queda en la columna de su primer hijo, así la línea principal baja recta
//   y las variantes se abren hacia la derecha.
//
// Como cada subárbol ocupa columnas contiguas, los conectores nunca se cruzan.

import type { OpeningNode } from './tree'

export type TreeCell = { node: OpeningNode; col: number; row: number }

export function layoutTree(root: OpeningNode): TreeCell[] {
  const cells: TreeCell[] = []
  let nextCol = 0
  function visit(node: OpeningNode): number {
    const col = node.children.length === 0 ? nextCol++ : (node.children.map(visit)[0] ?? nextCol)
    cells.push({ node, col, row: node.ply })
    return col
  }
  visit(root)
  return cells
}
