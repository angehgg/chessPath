import { espanola } from './espanola'
import { buildOpeningTree, type OpeningTree } from './tree'

/** Todas las aperturas disponibles, ya convertidas en árboles. */
export const OPENINGS: readonly OpeningTree[] = [buildOpeningTree(espanola)]

export function findOpening(id: string): OpeningTree | undefined {
  return OPENINGS.find((o) => o.data.id === id)
}
