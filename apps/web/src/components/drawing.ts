// Flechas y círculos dibujados a mano sobre el tablero (como en lichess):
// - Clic derecho y arrastrar de una casilla a otra → flecha.
// - Clic derecho en una casilla (sin moverse de ella) → círculo.
// - Repetir lo mismo lo borra; repetirlo con otro color lo cambia de color.
// - El color sale de las teclas pulsadas: nada = verde, Mayús = rojo, Alt (o Ctrl) =
//   azul, Mayús + Alt = amarillo.
// - Clic izquierdo en el tablero o una jugada nueva lo borran todo.
//
// Aquí solo hay funciones puras (sin React): reciben un dibujo y devuelven otro.

import type { Square } from '@chesspath/engine'

/** Colores para dibujar (los de lichess, que se distinguen bien sobre el tablero). */
export const DRAW_COLORS = {
  green: '#15781b',
  red: '#b02020',
  blue: '#1d4ed8',
  yellow: '#e68f00',
} as const

export type DrawColor = keyof typeof DRAW_COLORS

export type DrawnArrow = { from: Square; to: Square; color: DrawColor }
export type DrawnCircle = { square: Square; color: DrawColor }
export type Drawing = { arrows: readonly DrawnArrow[]; circles: readonly DrawnCircle[] }

export const EMPTY_DRAWING: Drawing = { arrows: [], circles: [] }

/** Teclas modificadoras de un evento del ratón (solo lo que hace falta). */
type Modifiers = { shiftKey: boolean; altKey: boolean; ctrlKey: boolean; metaKey: boolean }

/** Color según las teclas pulsadas al empezar a dibujar. */
export function colorFromModifiers(e: Modifiers): DrawColor {
  const alt = e.altKey || e.ctrlKey || e.metaKey
  if (e.shiftKey && alt) return 'yellow'
  if (e.shiftKey) return 'red'
  if (alt) return 'blue'
  return 'green'
}

export function isEmpty(d: Drawing): boolean {
  return d.arrows.length === 0 && d.circles.length === 0
}

/**
 * Añade, quita o recolorea una forma: flecha si `from !== to`, círculo si son iguales.
 * - No existía → se añade.
 * - Existía con el mismo color → se quita.
 * - Existía con otro color → se cambia el color.
 */
export function toggleShape(d: Drawing, from: Square, to: Square, color: DrawColor): Drawing {
  if (from === to) {
    const old = d.circles.find((c) => c.square === from)
    const rest = d.circles.filter((c) => c.square !== from)
    const circles = old?.color === color ? rest : [...rest, { square: from, color }]
    return { ...d, circles }
  }
  const old = d.arrows.find((a) => a.from === from && a.to === to)
  const rest = d.arrows.filter((a) => !(a.from === from && a.to === to))
  const arrows = old?.color === color ? rest : [...rest, { from, to, color }]
  return { ...d, arrows }
}
