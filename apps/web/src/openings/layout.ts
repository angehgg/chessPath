// Disposición del árbol en una cuadrícula:
// - fila = número de media jugada (el tiempo avanza hacia abajo),
// - columna = cada variante baja por su propia columna. La línea principal (el primer
//   hijo de cada nodo) sigue recta; las demás variantes se colocan en la columna libre
//   MÁS CERCANA a su jugada de origen, a la derecha o a la izquierda, sin que ningún
//   conector cruce a otro.
//
// Para comprobar choques se usa una cuadrícula de "medias filas":
//   fila 2·r     → la miniatura de la jugada r,
//   fila 2·r + 1 → el hueco de debajo, por donde pasan los conectores.

import type { OpeningNode } from './tree'

export type TreeCell = { node: OpeningNode; col: number; row: number }

/** Cadena de una variante: el nodo y sus primeros hijos hasta el final. */
function chainFrom(node: OpeningNode): OpeningNode[] {
  const chain = [node]
  for (let n = node.children[0]; n !== undefined; n = n.children[0]) chain.push(n)
  return chain
}

export function layoutTree(root: OpeningNode): TreeCell[] {
  /** Qué ocupa cada hueco de la cuadrícula: 'col,medioFila' → dueño. */
  const used = new Map<string, string>()
  const colOf = new Map<OpeningNode, number>()
  const key = (col: number, half: number) => `${col},${half}`

  /** Huecos que ocuparía una variante colocada en `col` (con su conector desde el padre). */
  function cellsFor(chain: OpeningNode[], col: number, parentCol: number | null) {
    const cells: { k: string; owner: string }[] = []
    const id = chain[0]?.id ?? ''
    chain.forEach((n, i) => {
      cells.push({ k: key(col, 2 * n.ply), owner: `node:${n.id}` })
      if (i < chain.length - 1) cells.push({ k: key(col, 2 * n.ply + 1), owner: `line:${id}` })
    })
    const first = chain[0]
    if (first?.parent && parentCol !== null) {
      // Tramo horizontal en el hueco de debajo del padre. Varios hermanos pueden
      // compartirlo (es el mismo "bus"), por eso el dueño es el padre.
      const half = 2 * first.parent.ply + 1
      const step = col > parentCol ? 1 : -1
      for (let c = parentCol + step; c !== col + step; c += step) {
        cells.push({ k: key(c, half), owner: `bus:${first.parent.id}` })
      }
    }
    return cells
  }

  function fits(cells: { k: string; owner: string }[]): boolean {
    return cells.every(({ k, owner }) => {
      const current = used.get(k)
      return current === undefined || (current === owner && owner.startsWith('bus:'))
    })
  }

  function place(chain: OpeningNode[], col: number, parentCol: number | null) {
    for (const { k, owner } of cellsFor(chain, col, parentCol)) used.set(k, owner)
    for (const n of chain) colOf.set(n, col)
    // Las variantes que salen de esta cadena, de abajo arriba: las más profundas
    // (y cortas) se colocan antes y quedan más pegadas a su origen.
    for (const n of [...chain].reverse()) {
      for (const branch of n.children.slice(1)) placeBranch(branch, col)
    }
  }

  function placeBranch(start: OpeningNode, parentCol: number) {
    const chain = chainFrom(start)
    // Columnas por distancia al origen: +1, −1, +2, −2, ...
    for (let d = 1; ; d++) {
      for (const col of [parentCol + d, parentCol - d]) {
        if (fits(cellsFor(chain, col, parentCol))) {
          place(chain, col, parentCol)
          return
        }
      }
    }
  }

  place(chainFrom(root), 0, null)

  // Normalizar: la columna más a la izquierda pasa a ser la 0.
  const minCol = Math.min(...colOf.values())
  return [...colOf].map(([node, col]) => ({ node, col: col - minCol, row: node.ply }))
}
