// Defensa India Antigua: 1.d4 Nf6 2.c4 d6

import type { OpeningData } from '../tree'

const TRUNK = 'd4 Nf6 c4 d6 Nc3'

export const indiaAntigua: OpeningData = {
  id: 'india-antigua',
  name: 'Defensa India Antigua',
  alias: 'Old Indian Defense',
  side: 'b',
  summary:
    'Como la India de Rey, pero con el alfil en e7 en lugar de g7. Un centro sólido con …d6 y …e5 y planes sencillos.',
  lines: [
    {
      name: 'Variante principal',
      moves: `${TRUNK} Nbd7 e4 e5 Nf3 c6 Be2 Be7 O-O O-O Re1 a6 Bf1 b5`,
      plan: 'Ganas espacio en el flanco de dama con …b5 y …Bb7. Mantén el peón de e5: si las blancas cambian, la columna d se abre y tus piezas están listas.',
    },
    {
      name: 'Centro cerrado',
      moves: `${TRUNK} e5 d5 Be7 e4 O-O Bd3 Na6 Nge2 Nc5 Bc2 a5 O-O`,
      plan: 'El caballo de c5 es tu mejor pieza: apóyalo con …a5. Prepara …Nh5 y …f5 para atacar en el flanco de rey, como en la India de Rey.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 Nf6 c4 d6': {
      name: 'Defensa India Antigua',
      comment: 'Preparas …e5 para disputar el centro.',
    },
    [`${TRUNK} Nbd7`]: { comment: 'Refuerza e5 antes de jugarlo.' },
    [`${TRUNK} Nbd7 e4 e5`]: { comment: 'Tu centro está firme.' },
    [`${TRUNK} e5 d5`]: { comment: 'Las blancas cierran el centro y ganan espacio.' },
    [`${TRUNK} e5 d5 Be7 e4 O-O Bd3 Na6`]: {
      comment: 'El caballo va a c5, su casilla ideal.',
    },
  },
}
