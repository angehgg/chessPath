// Forma de las flechas del tablero: un polígono de esquinas rectas (cuerpo + punta).
//
// Las coordenadas van en casillas (el SVG del tablero mide 8×8) y la `y` crece hacia
// abajo. Los saltos de caballo se dibujan en L: primero el tramo largo (2 casillas)
// y luego el corto (1), como se mueve la pieza.

type Point = readonly [number, number]

// Medidas, en casillas.
const SHAFT = 0.24 // grosor del cuerpo
const HEAD_HALF = 0.36 // media anchura de la punta
const HEAD_LEN = 0.42 // largo de la punta
const START_GAP = 0.28 // margen desde el centro de la casilla de origen
const END_GAP = 0.12 // la punta no llega al centro exacto de la de destino

// Pequeñas operaciones con vectores: sumar y multiplicar por un número.
const add = (...ps: Point[]): Point => [
  ps.reduce((s, p) => s + p[0], 0),
  ps.reduce((s, p) => s + p[1], 0),
]
const scale = (p: Point, k: number): Point => [p[0] * k, p[1] * k]

/** ¿Es un salto de caballo? (2 casillas en un eje y 1 en el otro.) */
export function isKnightJump(from: Point, to: Point): boolean {
  const dx = Math.abs(to[0] - from[0])
  const dy = Math.abs(to[1] - from[1])
  return (dx === 1 && dy === 2) || (dx === 2 && dy === 1)
}

/**
 * Vértices de la flecha entre los centros de dos casillas.
 * Recta en general; en L si es un salto de caballo.
 */
export function arrowPoints(from: Point, to: Point): Point[] {
  return isKnightJump(from, to) ? knightArrow(from, to) : straightArrow(from, to)
}

function straightArrow(from: Point, to: Point): Point[] {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1])
  // u: dirección de la flecha (largo 1); n: perpendicular, para dar grosor.
  const u: Point = [(to[0] - from[0]) / len, (to[1] - from[1]) / len]
  const n: Point = [-u[1], u[0]]
  const w = SHAFT / 2
  const start = add(from, scale(u, START_GAP))
  const tip = add(to, scale(u, -END_GAP))
  const base = add(tip, scale(u, -HEAD_LEN)) // donde empieza la punta
  return [
    add(start, scale(n, w)),
    add(base, scale(n, w)),
    add(base, scale(n, HEAD_HALF)),
    tip,
    add(base, scale(n, -HEAD_HALF)),
    add(base, scale(n, -w)),
    add(start, scale(n, -w)),
  ]
}

function knightArrow(from: Point, to: Point): Point[] {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  // Primer tramo por el eje largo (el de las 2 casillas), luego gira.
  const longX = Math.abs(dx) === 2
  const corner: Point = longX ? [to[0], from[1]] : [from[0], to[1]]
  // u1: dirección del primer tramo; u2: la del segundo (hacia donde gira).
  const u1: Point = longX ? [Math.sign(dx), 0] : [0, Math.sign(dy)]
  const u2: Point = longX ? [0, Math.sign(dy)] : [Math.sign(dx), 0]
  const w = SHAFT / 2
  const start = add(from, scale(u1, START_GAP))
  const tip = add(to, scale(u2, -END_GAP))
  const base = add(tip, scale(u2, -HEAD_LEN))
  // Contorno: por el lado de dentro de la curva hasta la punta y vuelta por fuera.
  return [
    add(start, scale(u2, w)), // inicio, lado de dentro
    add(corner, scale(u1, -w), scale(u2, w)), // esquina de dentro
    add(base, scale(u1, -w)),
    add(base, scale(u1, -HEAD_HALF)),
    tip,
    add(base, scale(u1, HEAD_HALF)),
    add(base, scale(u1, w)),
    add(corner, scale(u1, w), scale(u2, -w)), // esquina de fuera
    add(start, scale(u2, -w)), // inicio, lado de fuera
  ]
}
