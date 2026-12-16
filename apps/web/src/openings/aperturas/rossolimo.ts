// Variante Rossolimo contra la Siciliana: 1.e4 c5 2.Nf3 Nc6 3.Bb5

import type { OpeningData } from '../tree'

const TRUNK = 'e4 c5 Nf3 Nc6 Bb5'

export const rossolimo: OpeningData = {
  id: 'rossolimo',
  name: 'Siciliana Rossolimo',
  alias: 'Variante 3.Bb5 contra la Siciliana',
  side: 'w',
  summary:
    'Contra 2…Nc6, el alfil sale a b5 como en la Española. Las blancas evitan la Siciliana Abierta y juegan contra la estructura de peones negra.',
  lines: [
    {
      name: 'Con …g6',
      moves: `${TRUNK} g6 Bxc6 dxc6 d3 Bg7 h3 Nf6 Nc3 O-O Be3 b6 Qd2 e5 Bh6`,
      plan: 'Cambia el alfil de g7, el mejor defensor del rey negro. Después juega Nh2 y f4 para abrir el flanco de rey, o enroca largo y empuja g4.',
    },
    {
      name: 'Con …e6',
      moves: `${TRUNK} e6 O-O Nge7 Re1 a6 Bxc6 Nxc6 d4 cxd4 Nxd4 Qc7 Nc3`,
      plan: 'Vas por delante en desarrollo. Juega Be3, Qd2 o Qg4 y Rad1; el caballo de d4 puede ir a f5 o b5 para presionar d6.',
    },
  ],
  notes: {
    e4: { comment: 'Ocupa el centro.' },
    'e4 c5 Nf3 Nc6': { comment: 'Las negras presionan d4.' },
    [TRUNK]: {
      name: 'Siciliana Rossolimo',
      comment: 'Amenaza cambiar en c6 y doblar los peones negros.',
    },
    [`${TRUNK} g6 Bxc6`]: { comment: 'Cede el alfil, pero las negras quedan con peones doblados.' },
    [`${TRUNK} g6 Bxc6 dxc6 d3`]: {
      comment: 'Cierra el centro para que los alfiles negros no se luzcan.',
    },
    [`${TRUNK} e6`]: { comment: 'Las negras preparan …Nge7 para recapturar con el caballo.' },
  },
}
