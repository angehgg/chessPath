// Sistema Colle: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3

import type { OpeningData } from '../tree'

const TRUNK = 'd4 d5 Nf3 Nf6 e3 e6 Bd3 c5'

export const colle: OpeningData = {
  id: 'colle',
  name: 'Sistema Colle',
  alias: 'Colle System',
  side: 'w',
  summary:
    'Un sistema sencillo y sólido: peones en d4 y e3, alfil en d3 apuntando al enroque negro, y la ruptura e4 cuando todo está listo.',
  lines: [
    {
      name: 'Colle-Koltanowski',
      moves: `${TRUNK} c3 Nc6 Nbd2 Bd6 O-O O-O dxc5 Bxc5 e4 Qc7 Qe2`,
      plan: 'Empuja e5 para echar al caballo de f6: tu alfil de d3 y la dama apuntarán a h7. Si las negras cambian en e4, recaptura con el caballo y lleva las piezas al flanco de rey.',
    },
    {
      name: 'Colle-Zukertort',
      moves: `${TRUNK} b3 Nc6 O-O Bd6 Bb2 O-O Nbd2 b6 Ne5 Bb7 a3`,
      plan: 'Tus dos alfiles (d3 y b2) apuntan al rey negro. Juega f4 y Rf3 para atacar en el flanco de rey, con el caballo bien asentado en e5.',
    },
    {
      name: 'Contra el fianchetto',
      moves: 'd4 Nf6 Nf3 g6 e3 Bg7 Bd3 O-O O-O d6 Nbd2 Nbd7 e4 e5 c3',
      plan: 'Centro clásico con c3, d4 y e4. Juega Re1 y Qc2; si las negras cambian en d4, recaptura con el peón de c y tendrás un centro grande.',
    },
  ],
  notes: {
    d4: { comment: 'Ocupa el centro.' },
    'd4 d5 Nf3 Nf6 e3': { comment: 'Un centro sólido, aunque encierra el alfil de c1.' },
    'd4 d5 Nf3 Nf6 e3 e6 Bd3': {
      name: 'Sistema Colle',
      comment: 'El alfil apunta a h7, el punto débil del enroque negro.',
    },
    [`${TRUNK} c3`]: { comment: 'Refuerza d4: si las negras cambian, recapturas con peón.' },
    [`${TRUNK} c3 Nc6 Nbd2 Bd6 O-O O-O dxc5 Bxc5 e4`]: {
      comment: 'La ruptura central: el objetivo del Colle.',
    },
    [`${TRUNK} b3`]: {
      name: 'Colle-Zukertort',
      comment: 'El alfil de c1 saldrá por b2 en lugar de quedarse encerrado.',
    },
    [`${TRUNK} b3 Nc6 O-O Bd6 Bb2 O-O Nbd2 b6 Ne5`]: {
      comment: 'Un caballo fuerte en el centro, apoyado por d4 y f4.',
    },
  },
}
