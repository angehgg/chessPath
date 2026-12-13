// Registro de aperturas. Para añadir una nueva: crea su archivo en `aperturas/` (juegas
// con blancas) o en `defensas/` (juegas con negras) y añádela a la lista de abajo.
// Los tests comprueban que todas las jugadas son legales.

import type { Color } from '@chesspath/engine'
import { escocesa } from './aperturas/escocesa'
import { espanola } from './aperturas/espanola'
import { gambitoDama } from './aperturas/gambitoDama'
import { gambitoRey } from './aperturas/gambitoRey'
import { inglesa } from './aperturas/inglesa'
import { italiana } from './aperturas/italiana'
import { londres } from './aperturas/londres'
import { vienesa } from './aperturas/vienesa'
import { alekhine } from './defensas/alekhine'
import { caroKann } from './defensas/caroKann'
import { escandinava } from './defensas/escandinava'
import { eslava } from './defensas/eslava'
import { francesa } from './defensas/francesa'
import { grunfeld } from './defensas/grunfeld'
import { holandesa } from './defensas/holandesa'
import { indiaRey } from './defensas/indiaRey'
import { nimzoIndia } from './defensas/nimzoIndia'
import { petrov } from './defensas/petrov'
import { pirc } from './defensas/pirc'
import { siciliana } from './defensas/siciliana'
import { buildOpeningTree, type OpeningData, type OpeningNode, type OpeningTree } from './tree'

const ALL: OpeningData[] = [
  // Aperturas (blancas)
  espanola,
  italiana,
  gambitoDama,
  londres,
  escocesa,
  inglesa,
  vienesa,
  gambitoRey,
  // Defensas (negras): primero contra 1.e4, luego contra 1.d4
  siciliana,
  francesa,
  caroKann,
  escandinava,
  petrov,
  alekhine,
  pirc,
  eslava,
  indiaRey,
  nimzoIndia,
  grunfeld,
  holandesa,
]

/** Todas las aperturas disponibles, ya convertidas en árboles. */
export const OPENINGS: readonly OpeningTree[] = ALL.map(buildOpeningTree)

export function findOpening(id: string): OpeningTree | undefined {
  return OPENINGS.find((o) => o.data.id === id)
}

/**
 * Las dos entradas del menú. Una «apertura» se aprende con blancas y una «defensa» con
 * negras: la categoría sale directamente del bando (`side`) de cada apertura.
 */
export type Category = {
  side: Color
  /** Ruta de la lista: '/aperturas' o '/defensas'. La de cada apertura cuelga de ella. */
  path: string
  title: string
  description: string
}

export const CATEGORIES: readonly Category[] = [
  {
    side: 'w',
    path: '/aperturas',
    title: 'Aperturas',
    description: 'Juegas con blancas y tomas la iniciativa desde la primera jugada.',
  },
  {
    side: 'b',
    path: '/defensas',
    title: 'Defensas',
    description: 'Juegas con negras y aprendes a responder a 1.e4 y a 1.d4.',
  },
]

export function categoryOf(data: OpeningData): Category {
  return CATEGORIES.find((c) => c.side === data.side)!
}

export function openingsOf(category: Category): OpeningTree[] {
  return OPENINGS.filter((o) => o.data.side === category.side)
}

/** La posición característica de la apertura: el nodo que lleva su nombre. */
export function signatureNode(tree: OpeningTree): OpeningNode | undefined {
  return [...tree.nodes.values()].find((n) => n.name === tree.data.name)
}
