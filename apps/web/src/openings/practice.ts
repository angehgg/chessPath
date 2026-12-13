// Practicar una apertura en el tablero: comparar la partida con el árbol de la apertura.
//
// El jugador mueve su bando y el rival responde con jugadas de la teoría (al azar o
// elegidas por el jugador). Se puede practicar toda la apertura o una sola variante.
// Aquí solo hay funciones puras (sin React): reciben datos y devuelven datos.

import type { OpeningLine, OpeningNode, OpeningTree } from './tree'

/**
 * Posiciones (ids) permitidas al practicar: las de una variante, o `null` = todas.
 * Un id es la secuencia de jugadas hasta esa posición, p. ej. 'e4 e5 Nf3'.
 */
export type Allowed = ReadonlySet<string> | null

/** Ids de todas las posiciones por las que pasa una variante. */
export function lineIds(line: OpeningLine): Set<string> {
  const ids = new Set<string>()
  let id = ''
  for (const san of line.moves.trim().split(/\s+/)) {
    id = id === '' ? san : `${id} ${san}`
    ids.add(id)
  }
  return ids
}

/**
 * Colores de las variantes, en el orden en que aparecen en la apertura. Elegidos para
 * distinguirse bien sobre las casillas marrones (sin rojo: el rojo es para los errores).
 */
export const VARIANT_COLORS = [
  '#2563eb', // azul
  '#16a34a', // verde
  '#9333ea', // morado
  '#ea580c', // naranja
  '#0891b2', // cian
  '#db2777', // rosa
  '#ca8a04', // mostaza
  '#475569', // gris pizarra
] as const

/** Color de la variante número `index` (si hay más variantes que colores, se repiten). */
export function variantColor(index: number): string {
  return VARIANT_COLORS[index % VARIANT_COLORS.length]!
}

/** Unión de las posiciones de varias variantes (las activadas en la leyenda). */
export function unionIds(sets: readonly ReadonlySet<string>[]): Set<string> {
  const all = new Set<string>()
  for (const set of sets) for (const id of set) all.add(id)
  return all
}

/** ¿Pasa la variante por la posición `id`? (La posición inicial, '', está en todas.) */
export function passesThrough(ids: ReadonlySet<string>, id: string): boolean {
  return id === '' || ids.has(id)
}

/** Jugadas de teoría desde `node` que entran en lo que se practica. */
export function bookMoves(node: OpeningNode, allowed: Allowed): OpeningNode[] {
  return allowed === null ? node.children : node.children.filter((c) => allowed.has(c.id))
}

export type BookState = {
  /** La última posición de la partida que sigue la teoría. */
  node: OpeningNode
  /**
   * Índice (en las jugadas recibidas) de la primera jugada que NO es de lo que se
   * practica, o `null` si todas lo son.
   */
  offBookAt: number | null
}

/**
 * Recorre el árbol siguiendo las jugadas (en SAN) desde la posición inicial.
 * Se para en la primera jugada que no está en la apertura (o en la variante elegida).
 */
export function followBook(
  tree: OpeningTree,
  sans: readonly string[],
  allowed: Allowed = null,
): BookState {
  let node = tree.root
  for (const [i, san] of sans.entries()) {
    const child = bookMoves(node, allowed).find((c) => c.san === san)
    if (child === undefined) return { node, offBookAt: i }
    node = child
  }
  return { node, offBookAt: null }
}

/**
 * Elige al azar una de las jugadas posibles (la respuesta del rival).
 * `random` se puede cambiar en los tests para que el resultado sea fijo.
 */
export function pickReply(
  choices: readonly OpeningNode[],
  random: () => number = Math.random,
): OpeningNode | null {
  return choices[Math.floor(random() * choices.length)] ?? null
}
