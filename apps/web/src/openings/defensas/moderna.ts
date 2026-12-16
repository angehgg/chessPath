// Defensa Moderna: 1.e4 g6

import type { OpeningData } from '../tree'

const TRUNK = 'e4 g6 d4 Bg7'

export const moderna: OpeningData = {
  id: 'moderna',
  name: 'Defensa Moderna',
  alias: 'Modern Defense',
  side: 'b',
  summary:
    'Las negras dejan que las blancas ocupen el centro y lo atacan después desde el flanco. Flexible: el caballo de g8 aún no se ha comprometido, a diferencia de la Pirc.',
  lines: [
    {
      name: 'Contra Be3 y Qd2',
      moves: `${TRUNK} Nc3 d6 Be3 a6 Qd2 Nd7 f4 b5 Nf3 Bb7 Bd3`,
      plan: 'Ataca el centro con …c5 y …e6 o …Ngf6. Tus alfiles de g7 y b7 apuntan al centro blanco: cuando se abra, serán muy fuertes. Retrasa el enroque hasta ver dónde ataca el rival.',
    },
    {
      name: 'Contra c4 (Averbakh)',
      moves: `${TRUNK} c4 d6 Nc3 Nc6 Be3 e5 d5 Nce7`,
      plan: 'Centro cerrado, como en la India de Rey. Juega …f5 para atacar en el flanco de rey, con los caballos en f6 y g6 o e7.',
    },
    {
      name: 'Contra Nf3 y c3',
      moves: `${TRUNK} Nf3 d6 c3 Nf6 Bd3 O-O O-O Nc6 Re1 e5`,
      plan: 'Ahora tienes un centro clásico. Si las blancas cambian en e5, juega …dxe5 y lleva el caballo a h5 y f4. Si no, prepara …exd4 y presión sobre e4.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 g6': {
      name: 'Defensa Moderna',
      comment: 'Fianchetto: el alfil atacará el centro desde g7.',
    },
    [TRUNK]: { comment: 'El alfil ya presiona d4.' },
    [`${TRUNK} Nc3 d6 Be3 a6`]: {
      comment: 'Prepara …b5 para ganar espacio en el flanco de dama.',
    },
    [`${TRUNK} c4`]: { comment: 'Las blancas toman todavía más centro.' },
    [`${TRUNK} c4 d6 Nc3 Nc6`]: { comment: 'Presiona d4 y prepara …e5.' },
    [`${TRUNK} Nf3 d6 c3`]: { comment: 'Un centro sólido y tranquilo.' },
  },
}
