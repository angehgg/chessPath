// Vista "camino": en lugar de dibujar el árbol entero, se muestra UNA línea
// (desde el inicio hasta el final de la variante) y en cada bifurcación se
// indican las otras opciones. Los tramos sin nada especial se pliegan.

import type { OpeningNode, OpeningTree } from './tree'

/** La línea completa que pasa por `node`: del inicio a `node` y de ahí hasta el final. */
export function lineThrough(node: OpeningNode): OpeningNode[] {
  const line: OpeningNode[] = []
  for (let n: OpeningNode | null = node; n !== null; n = n.parent) line.unshift(n)
  for (let n = node.children[0]; n !== undefined; n = n.children[0]) line.push(n)
  return line
}

/** Último nodo siguiendo siempre la continuación principal. */
export function leafOf(node: OpeningNode): OpeningNode {
  let n = node
  while (n.children[0] !== undefined) n = n.children[0]
  return n
}

/** Dónde empieza la variante a la que pertenece `node` (el nodo con `lineName`). */
export function variantStart(node: OpeningNode): OpeningNode | null {
  for (let n: OpeningNode | null = node; n !== null; n = n.parent) {
    if (n.lineName !== undefined) return n
  }
  return null
}

/** Cuántas variantes (finales) hay a partir de `node`. */
export function countVariants(node: OpeningNode): number {
  if (node.children.length === 0) return 1
  return node.children.reduce((sum, c) => sum + countVariants(c), 0)
}

/** Nombre para una opción alternativa: el suyo, o el de la variante a la que lleva. */
export function optionName(node: OpeningNode): string {
  return node.name ?? node.lineName ?? variantStart(leafOf(node))?.lineName ?? ''
}

/** Una entrada por variante, en el orden en que se escribieron: nombre y nodo donde empieza. */
export function variantList(tree: OpeningTree): { name: string; start: OpeningNode }[] {
  const starts = [...tree.nodes.values()].filter((n) => n.lineName !== undefined)
  return tree.data.lines.flatMap((line) => {
    const start = starts.find((n) => n.lineName === line.name)
    return start ? [{ name: line.name, start }] : []
  })
}

export type PathItem =
  | {
      kind: 'node'
      node: OpeningNode
      /** Otras jugadas posibles desde aquí (además de la que sigue en la línea). */
      alternatives: OpeningNode[]
      /** Si este nodo abre un tramo desplegado, su clave (para poder volver a plegarlo). */
      foldKey?: string
    }
  | { kind: 'collapsed'; key: string; nodes: OpeningNode[] }

export type PathOptions = {
  /** Nodos que deben verse siempre (el elegido, el de la reproducción...). */
  keep: ReadonlySet<string>
  /** Tramos que el usuario ha desplegado (por la clave del tramo). */
  expanded: ReadonlySet<string>
  /** false = no plegar nada (durante la reproducción, para que no salte la pantalla). */
  collapse: boolean
}

/**
 * Convierte una línea en lo que se pinta: nodos importantes con captura y tramos plegados.
 * Importantes: inicio, final, con nombre, bifurcaciones y los de `keep`.
 * Solo se pliegan tramos de 2 o más jugadas (plegar una sola no ahorra nada).
 */
export function buildPathItems(line: OpeningNode[], options: PathOptions): PathItem[] {
  const alternativesAt = (i: number) => {
    const node = line[i]
    const next = line[i + 1]
    return node ? node.children.filter((c) => c !== next) : []
  }
  const isKey = (i: number) => {
    const node = line[i]
    if (!node) return false
    return (
      i === 0 ||
      i === line.length - 1 ||
      node.name !== undefined ||
      node.lineName !== undefined ||
      alternativesAt(i).length > 0 ||
      options.keep.has(node.id)
    )
  }

  const items: PathItem[] = []
  let i = 0
  while (i < line.length) {
    if (isKey(i) || !options.collapse) {
      const node = line[i]
      if (node) items.push({ kind: 'node', node, alternatives: alternativesAt(i) })
      i++
      continue
    }
    // Tramo de nodos no importantes.
    const run: OpeningNode[] = []
    while (i < line.length && !isKey(i)) {
      const node = line[i]
      if (node) run.push(node)
      i++
    }
    const key = run[0]?.id ?? ''
    if (run.length >= 2 && !options.expanded.has(key)) {
      items.push({ kind: 'collapsed', key, nodes: run })
    } else {
      run.forEach((node, j) => {
        const base = { kind: 'node' as const, node, alternatives: [] }
        items.push(j === 0 && run.length >= 2 ? { ...base, foldKey: key } : base)
      })
    }
  }
  return items
}
