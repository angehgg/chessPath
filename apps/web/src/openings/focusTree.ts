// Árbol "enfocado": se mantiene la forma de árbol, pero solo se despliega el camino
// elegido. Las demás opciones de cada bifurcación aparecen plegadas (una tarjeta cada
// una) al lado de donde salen; al elegir una, se despliega ella y se pliega la otra.
//
// Cuadrícula: fila = media jugada; columna 0 = el camino desplegado (tronco);
// las opciones plegadas van en las columnas +1, −1, +2, −2... de su fila.

import type { OpeningNode } from './tree'

export type FocusCell = {
  node: OpeningNode
  col: number
  row: number
  /** true = opción plegada (representa toda la rama que empieza en `node`). */
  folded: boolean
}

/** La línea completa que pasa por `node`: del inicio a `node` y de ahí hasta el final. */
export function lineThrough(node: OpeningNode): OpeningNode[] {
  const line: OpeningNode[] = []
  for (let n: OpeningNode | null = node; n !== null; n = n.parent) line.unshift(n)
  for (let n = node.children[0]; n !== undefined; n = n.children[0]) line.push(n)
  return line
}

/** Cuántas variantes (finales) hay a partir de `node`. */
export function countVariants(node: OpeningNode): number {
  if (node.children.length === 0) return 1
  return node.children.reduce((sum, c) => sum + countVariants(c), 0)
}

/** Nombres de las variantes que salen de `node`, en orden. */
export function variantNames(node: OpeningNode): string[] {
  const own = node.lineName !== undefined ? [node.lineName] : []
  return [...own, ...node.children.flatMap(variantNames)]
}

/** Jugadas desde `node` hasta el final de su continuación principal (incluido `node`). */
export function movesToEnd(node: OpeningNode): number {
  let count = 1
  for (let n = node.children[0]; n !== undefined; n = n.children[0]) count++
  return count
}

/** Columna de la opción plegada número `i` (0, 1, 2...): +1, −1, +2, −2... */
const sideColumn = (i: number) => (i % 2 === 0 ? i / 2 + 1 : -(i + 1) / 2)

/** Cuántas columnas hacen falta a cada lado del tronco para cualquier selección. */
export function sideSpan(root: OpeningNode): { left: number; right: number } {
  let left = 0
  let right = 0
  const visit = (n: OpeningNode) => {
    const alternatives = n.children.length - 1 // las que quedan plegadas
    right = Math.max(right, Math.ceil(alternatives / 2))
    left = Math.max(left, Math.floor(alternatives / 2))
    n.children.forEach(visit)
  }
  visit(root)
  return { left, right }
}

export function layoutFocused(selected: OpeningNode): FocusCell[] {
  const line = lineThrough(selected)
  const cells: FocusCell[] = []
  line.forEach((node, i) => {
    cells.push({ node, col: 0, row: node.ply, folded: false })
    const next = line[i + 1]
    node.children
      .filter((c) => c !== next)
      .forEach((alt, k) =>
        cells.push({ node: alt, col: sideColumn(k), row: alt.ply, folded: true }),
      )
  })
  return cells
}

/**
 * Árbol completo desplegado: el camino elegido va en el tronco (columna 0) y cada una de
 * las demás líneas ocupa su propia columna a un lado. Así nunca se pisan dos miniaturas:
 * cada columna es una línea y cada fila una media jugada.
 *
 * Para que los conectores no se crucen, las ramas que salen más abajo se colocan más
 * cerca de su línea, y las que salen más arriba, más hacia fuera.
 */
export function layoutExpanded(selected: OpeningNode): FocusCell[] {
  const cells: FocusCell[] = []
  // Siguiente columna libre a cada lado (derecha: +1, +2...; izquierda: −1, −2...).
  const free = { right: 1, left: -1 }
  const take = (dir: 1 | -1) => {
    if (dir === 1) return free.right++
    return free.left--
  }

  /** Coloca la rama que empieza en `node` (su línea principal y sus sub-ramas) hacia `dir`. */
  const placeBranch = (node: OpeningNode, dir: 1 | -1) => {
    const col = take(dir)
    const line: OpeningNode[] = []
    for (let n: OpeningNode | undefined = node; n !== undefined; n = n.children[0]) {
      line.push(n)
      cells.push({ node: n, col, row: n.ply, folded: false })
    }
    // Sub-ramas de abajo arriba, siempre hacia fuera.
    for (const n of [...line].reverse()) n.children.slice(1).forEach((c) => placeBranch(c, dir))
  }

  // Tronco: la línea que pasa por la posición elegida.
  const trunk = lineThrough(selected)
  for (const n of trunk) cells.push({ node: n, col: 0, row: n.ply, folded: false })
  // Ramas del tronco de abajo arriba; cada una al lado que tenga menos columnas ocupadas
  // (a igualdad, a la derecha), para que el árbol quede equilibrado.
  for (let i = trunk.length - 1; i >= 0; i--) {
    const next = trunk[i + 1]
    for (const alt of trunk[i].children.filter((c) => c !== next)) {
      placeBranch(alt, free.right <= -free.left ? 1 : -1)
    }
  }
  return cells
}
