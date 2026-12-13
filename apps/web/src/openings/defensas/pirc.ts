// Defensa Pirc: 1.e4 d6 2.d4 Nf6 3.Nc3 g6

import type { OpeningData } from '../tree'

const TRUNK = 'e4 d6 d4 Nf6 Nc3 g6'

export const pirc: OpeningData = {
  id: 'pirc',
  name: 'Defensa Pirc',
  side: 'b',
  summary:
    'Las negras dejan el centro a las blancas, hacen fianchetto con el alfil de rey y esperan el momento de contraatacar con …e5 o …c5.',
  lines: [
    {
      name: 'Variante Clásica',
      moves: `${TRUNK} Nf3 Bg7 Be2 O-O O-O c6 a4 Nbd7`,
      plan: 'Prepara …e5 con …Qc7 o …Re8. Cuando la juegues, tu alfil de g7 y tus piezas tendrán más espacio. Si las blancas cambian en e5, la columna d será tuya.',
    },
    {
      name: 'Ataque Austriaco',
      moves: `${TRUNK} f4 Bg7 Nf3 O-O Bd3 Na6 O-O c5 d5`,
      plan: 'Las blancas tienen mucho centro y atacarán con e5 o f5. Contraataca en el flanco de dama: …Nc7, …Rb8 y …b5. El caballo de a6 llegará a c7 para apoyar ese avance.',
    },
    {
      name: 'Ataque 150',
      moves: `${TRUNK} Be3 Bg7 Qd2 c6 f3 b5 Nge2 Nbd7`,
      plan: 'Las blancas quieren Bh6 y atacar con h4–h5. Sé rápido en el flanco de dama: …Qa5, …b4 y …a5. Si las blancas enrocan largo, tus peones irán directos contra su rey.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 d6': { comment: 'Controla e5 y prepara …Nf6.' },
    'e4 d6 d4 Nf6': { comment: 'Atacas e4 obligando a las blancas a defenderlo.' },
    [TRUNK]: {
      name: 'Defensa Pirc',
      comment: 'Preparas el fianchetto: tu alfil irá a g7, el corazón de la defensa.',
    },
    [`${TRUNK} Nf3 Bg7 Be2 O-O O-O c6`]: {
      comment: 'Prepara …b5 o …Qc7, y quita la casilla d5 a las piezas blancas.',
    },
    [`${TRUNK} f4`]: {
      name: 'Ataque Austriaco',
      comment: 'El centro más agresivo: las blancas amenazan avanzar e5.',
    },
    [`${TRUNK} f4 Bg7 Nf3 O-O Bd3 Na6`]: {
      comment: 'El caballo va a c7 por a6 para no tapar el peón de c.',
    },
    [`${TRUNK} f4 Bg7 Nf3 O-O Bd3 Na6 O-O c5`]: { comment: 'Golpeas el centro blanco.' },
    [`${TRUNK} Be3`]: { comment: 'Las blancas quieren Qd2 y Bh6 para cambiar tu alfil de g7.' },
    [`${TRUNK} Be3 Bg7 Qd2 c6 f3 b5`]: {
      comment: 'Ganas espacio en el flanco de dama antes de enrocar.',
    },
  },
}
