// Registro de aperturas. Para añadir una nueva: crea su archivo en `aperturas/` (juegas
// con blancas) o en `defensas/` (juegas con negras) y añádela a la lista de abajo.
// Los tests comprueban que todas las jugadas son legales.

import type { Color } from '@chesspath/engine'
import { alapin } from './aperturas/alapin'
import { alfil } from './aperturas/alfil'
import { ataqueIndioRey } from './aperturas/ataqueIndioRey'
import { bird } from './aperturas/bird'
import { catalana } from './aperturas/catalana'
import { colle } from './aperturas/colle'
import { cuatroCaballos } from './aperturas/cuatroCaballos'
import { escocesa } from './aperturas/escocesa'
import { espanola } from './aperturas/espanola'
import { gambitoDama } from './aperturas/gambitoDama'
import { gambitoRey } from './aperturas/gambitoRey'
import { inglesa } from './aperturas/inglesa'
import { italiana } from './aperturas/italiana'
import { larsen } from './aperturas/larsen'
import { londres } from './aperturas/londres'
import { reti } from './aperturas/reti'
import { rossolimo } from './aperturas/rossolimo'
import { smithMorra } from './aperturas/smithMorra'
import { torre } from './aperturas/torre'
import { trompowsky } from './aperturas/trompowsky'
import { vienesa } from './aperturas/vienesa'
import { alekhine } from './defensas/alekhine'
import { benko } from './defensas/benko'
import { benoni } from './defensas/benoni'
import { berlinesa } from './defensas/berlinesa'
import { bogoIndia } from './defensas/bogoIndia'
import { caroKann } from './defensas/caroKann'
import { contraInglesa } from './defensas/contraInglesa'
import { dosCaballos } from './defensas/dosCaballos'
import { escandinava } from './defensas/escandinava'
import { eslava } from './defensas/eslava'
import { francesa } from './defensas/francesa'
import { gambitoDamaAceptado } from './defensas/gambitoDamaAceptado'
import { gambitoDamaRehusado } from './defensas/gambitoDamaRehusado'
import { grunfeld } from './defensas/grunfeld'
import { holandesa } from './defensas/holandesa'
import { indiaAntigua } from './defensas/indiaAntigua'
import { indiaDama } from './defensas/indiaDama'
import { indiaRey } from './defensas/indiaRey'
import { marshall } from './defensas/marshall'
import { moderna } from './defensas/moderna'
import { nimzoIndia } from './defensas/nimzoIndia'
import { petrov } from './defensas/petrov'
import { philidor } from './defensas/philidor'
import { pirc } from './defensas/pirc'
import { siciliana } from './defensas/siciliana'
import { sveshnikov } from './defensas/sveshnikov'
import { tarrasch } from './defensas/tarrasch'
import {
  buildOpeningTree,
  type OpeningData,
  type OpeningNode,
  type OpeningTree,
  pathTo,
} from './tree'

const ALL: OpeningData[] = [
  // Aperturas (blancas): primero 1.e4, luego 1.d4 y después las demás primeras jugadas
  espanola,
  italiana,
  escocesa,
  cuatroCaballos,
  vienesa,
  alfil,
  gambitoRey,
  alapin,
  smithMorra,
  rossolimo,
  ataqueIndioRey,
  gambitoDama,
  londres,
  catalana,
  colle,
  torre,
  trompowsky,
  inglesa,
  reti,
  bird,
  larsen,
  // Defensas (negras): primero contra 1.e4, luego contra 1.d4 y después contra 1.c4
  siciliana,
  sveshnikov,
  francesa,
  caroKann,
  escandinava,
  petrov,
  dosCaballos,
  berlinesa,
  marshall,
  philidor,
  alekhine,
  pirc,
  moderna,
  gambitoDamaRehusado,
  gambitoDamaAceptado,
  eslava,
  tarrasch,
  indiaRey,
  nimzoIndia,
  indiaDama,
  bogoIndia,
  grunfeld,
  benoni,
  benko,
  indiaAntigua,
  holandesa,
  contraInglesa,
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

/** Un grupo de la lista: las aperturas que empiezan con la misma primera jugada blanca. */
export type OpeningGroup = { title: string; openings: OpeningTree[] }

/**
 * Agrupa las aperturas de una categoría por la primera jugada de las blancas en su
 * posición característica: 1.e4, 1.d4 y el resto juntas. Respeta el orden de la lista.
 */
export function groupByFirstMove(category: Category): OpeningGroup[] {
  const verb = category.side === 'w' ? 'Con' : 'Contra'
  const titleOf = (first: string | undefined) =>
    first === 'e4' || first === 'd4' ? `${verb} 1.${first}` : `${verb} otras primeras jugadas`
  const groups: OpeningGroup[] = []
  for (const tree of openingsOf(category)) {
    const signature = signatureNode(tree)
    const title = titleOf(signature && pathTo(signature)[0]?.san)
    const group = groups.find((g) => g.title === title)
    if (group) group.openings.push(tree)
    else groups.push({ title, openings: [tree] })
  }
  return groups
}
