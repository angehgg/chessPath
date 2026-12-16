// Apertura del Alfil: 1.e4 e5 2.Bc4

import type { OpeningData } from '../tree'

const TRUNK = 'e4 e5 Bc4 Nf6 d3'

export const alfil: OpeningData = {
  id: 'alfil',
  name: 'Apertura del Alfil',
  alias: "Bishop's Opening",
  side: 'w',
  summary:
    'El alfil apunta a f7 desde la segunda jugada. Deja libre el peón de f para un posible f4 y evita la Defensa Petrov.',
  lines: [
    {
      name: 'Con …c6 y …d5',
      moves: `${TRUNK} c6 Nf3 d5 Bb3 Bd6 Nc3 dxe4 Ng5 O-O Ncxe4 Nxe4 Nxe4`,
      plan: 'Posición abierta y equilibrada. Enroca, juega Qh5 o Qf3 y aprovecha que tu alfil de b3 apunta a f7. Las negras tienen más centro: ataca el peón de e5 con Re1 y f4.',
    },
    {
      name: 'Esquema italiano',
      moves: `${TRUNK} Bc5 Nf3 d6 c3 O-O O-O Bb6 Re1 c6 Nbd2`,
      plan: 'Es como un Giuoco Pianissimo. Lleva el caballo de d2 por f1 hasta g3, juega h3 y prepara d4 para ganar el centro.',
    },
  ],
  notes: {
    e4: { comment: 'Ocupa el centro.' },
    'e4 e5 Bc4': {
      name: 'Apertura del Alfil',
      comment: 'El alfil apunta a f7, el punto más débil del campo negro.',
    },
    'e4 e5 Bc4 Nf6': { comment: 'Las negras contraatacan el peón de e4.' },
    [TRUNK]: { comment: 'Defiende e4 con un peón. Tranquilo y sólido.' },
    [`${TRUNK} c6 Nf3 d5`]: { comment: 'Las negras ocupan el centro con dos peones.' },
    [`${TRUNK} c6 Nf3 d5 Bb3 Bd6 Nc3 dxe4 Ng5`]: {
      comment: 'Ataca f7 con el caballo y el alfil a la vez.',
    },
    [`${TRUNK} Bc5`]: { comment: 'Las negras copian la idea: alfil contra f2.' },
  },
}
