// Aperturas como árboles de caminos.
//
// Formato pensado para escribirse a mano con comodidad:
// - `lines`: cada variante es una línea completa de jugadas en SAN, separadas por espacios.
//   Las líneas que empiezan igual comparten tronco; el árbol se construye solo.
// - `notes`: explicaciones (y nombres opcionales) para posiciones concretas. La clave
//   es la secuencia de jugadas que lleva hasta ahí, escrita igual que en `lines`.
//
// El nombre de cada línea se coloca en el punto donde se separa de todas las demás.

import {
  applyMove,
  type Color,
  initialPosition,
  type Move,
  type Position,
  sanToMove,
} from '@chesspath/engine'

export type OpeningLine = {
  name: string
  /** Jugadas en SAN separadas por espacios: 'e4 e5 Nf3 ...' */
  moves: string
  /**
   * Qué hacer cuando se acaba la teoría: el plan típico para tu bando, en pocas
   * frases. Se muestra al llegar al final de la variante, antes de jugar desde ahí.
   */
  plan?: string
}

export type OpeningNote = {
  /** Nombre de la posición (p. ej. 'Defensa Morphy'). */
  name?: string
  /** Por qué se juega esta jugada. */
  comment?: string
}

export type OpeningData = {
  id: string
  name: string
  /** Otros nombres con los que se conoce. */
  alias?: string
  /** Bando que aprende la apertura. */
  side: Color
  summary: string
  lines: OpeningLine[]
  notes: Record<string, OpeningNote>
}

export type OpeningNode = {
  /** Secuencia de jugadas hasta aquí ('' en la raíz). Sirve de identificador. */
  id: string
  /** Jugada en SAN ('' en la raíz). */
  san: string
  /** Medias jugadas desde el inicio (0 en la raíz). */
  ply: number
  move: Move | null
  /** Posición DESPUÉS de esta jugada. */
  position: Position
  name?: string
  comment?: string
  /** Nombre de la variante que empieza aquí (si en este punto se separa una línea). */
  lineName?: string
  /** Si aquí termina una variante: cuál y su plan. */
  endOfLine?: { name: string; plan?: string }
  parent: OpeningNode | null
  children: OpeningNode[]
}

export type OpeningTree = {
  data: OpeningData
  root: OpeningNode
  /** Todos los nodos por id. */
  nodes: Map<string, OpeningNode>
}

/** Construye el árbol. Lanza un Error si alguna jugada no es legal (el test lo vigila). */
export function buildOpeningTree(data: OpeningData): OpeningTree {
  const root: OpeningNode = {
    id: '',
    san: '',
    ply: 0,
    move: null,
    position: initialPosition(),
    parent: null,
    children: [],
  }
  const nodes = new Map<string, OpeningNode>([['', root]])
  /** Cuántas líneas pasan por cada nodo. */
  const linesThrough = new Map<string, number>()

  for (const line of data.lines) {
    let node = root
    const sans = line.moves.trim().split(/\s+/)
    for (const san of sans) {
      const id = node.id === '' ? san : `${node.id} ${san}`
      let child = nodes.get(id)
      if (child === undefined) {
        const move = sanToMove(node.position, san)
        if (move === null) {
          throw new Error(`${data.name} / ${line.name}: jugada ilegal '${san}' tras '${node.id}'`)
        }
        child = {
          id,
          san,
          ply: node.ply + 1,
          move,
          position: applyMove(node.position, move),
          parent: node,
          children: [],
          ...data.notes[id],
        }
        node.children.push(child)
        nodes.set(id, child)
      }
      node = child
      linesThrough.set(id, (linesThrough.get(id) ?? 0) + 1)
    }
    if (node.endOfLine !== undefined) {
      throw new Error(`${data.name}: '${line.name}' acaba igual que '${node.endOfLine.name}'`)
    }
    node.endOfLine = { name: line.name, plan: line.plan }
  }

  // El nombre de cada línea va en su primera jugada por la que no pasa ninguna otra línea.
  for (const line of data.lines) {
    let id = ''
    for (const san of line.moves.trim().split(/\s+/)) {
      id = id === '' ? san : `${id} ${san}`
      const node = nodes.get(id)
      if (node !== undefined && linesThrough.get(id) === 1) {
        node.lineName = line.name
        break
      }
    }
  }

  for (const key of Object.keys(data.notes)) {
    if (!nodes.has(key))
      throw new Error(`${data.name}: la nota '${key}' no corresponde a ninguna línea`)
  }
  return { data, root, nodes }
}

/** '3.Bb5' para las blancas, '3…a6' para las negras. */
export function moveLabel(node: OpeningNode): string {
  const number = Math.floor((node.ply - 1) / 2) + 1
  return node.ply % 2 === 1 ? `${number}.${node.san}` : `${number}…${node.san}`
}

/** Nodos desde la raíz (sin incluirla) hasta `node`. */
export function pathTo(node: OpeningNode): OpeningNode[] {
  const path: OpeningNode[] = []
  for (let n: OpeningNode | null = node; n !== null && n.parent !== null; n = n.parent)
    path.unshift(n)
  return path
}

/** Texto de la secuencia: '1.e4 e5 2.Nf3 Nc6 3.Bb5'. */
export function pathText(node: OpeningNode): string {
  return pathTo(node)
    .map((n) => (n.ply % 2 === 1 ? `${Math.floor(n.ply / 2) + 1}.${n.san}` : n.san))
    .join(' ')
}

/** El nombre más cercano subiendo por el árbol (la variante en la que estamos). */
export function nearestName(node: OpeningNode): string | null {
  for (let n: OpeningNode | null = node; n !== null; n = n.parent) {
    const name = n.name ?? n.lineName
    if (name !== undefined) return name
  }
  return null
}
