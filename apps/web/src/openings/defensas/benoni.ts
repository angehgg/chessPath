// Defensa Benoni Moderna: 1.d4 Nf6 2.c4 c5 3.d5 e6

import type { OpeningData } from '../tree'

const TRUNK = 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6'

export const benoni: OpeningData = {
  id: 'benoni',
  name: 'Defensa Benoni',
  alias: 'Benoni Moderna',
  side: 'b',
  summary:
    'Una defensa combativa: las negras ceden el centro a cambio de una mayoría de peones en el flanco de dama y un alfil muy fuerte en g7.',
  lines: [
    {
      name: 'Variante Clásica',
      moves: `${TRUNK} e4 g6 Nf3 Bg7 Be2 O-O O-O Re8 Nd2 Na6 f3 Nc7 a4 b6`,
      plan: 'Prepara …a6, …Rb8 y …b5 para movilizar tu mayoría de peones del flanco de dama. Vigila la ruptura e5 de las blancas: tu torre de e8 y el caballo de c7 la frenan.',
    },
    {
      name: 'Ataque Taimanov',
      moves: `${TRUNK} e4 g6 f4 Bg7 Bb5+ Nfd7 a4 O-O Nf3 Na6 O-O Nb4`,
      plan: 'Las blancas amenazan e5. Juega …a6 y …Rb8, o …Nf6 y …Re8 para presionar e4. Tu caballo de b4 es muy fuerte: no dejes que lo echen.',
    },
    {
      name: 'Variante del Fianchetto',
      moves: `${TRUNK} Nf3 g6 g3 Bg7 Bg2 O-O O-O Re8 Nd2 a6 a4 Nbd7 h3 Rb8`,
      plan: 'Prepara …b5: es tu plan principal. Si las blancas lo impiden con a5, juega …Ne5 y …Nh5 o …Nf6–h5 para buscar juego en el flanco de rey.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 Nf6 c4 c5': { comment: 'Golpeas d4 desde el flanco.' },
    'd4 Nf6 c4 c5 d5': { comment: 'Las blancas ganan espacio en lugar de cambiar.' },
    'd4 Nf6 c4 c5 d5 e6': {
      name: 'Defensa Benoni',
      comment: 'Abres la columna e y preparas la estructura de la Benoni Moderna.',
    },
    [TRUNK]: {
      comment:
        'La estructura típica: tienes mayoría en el flanco de dama; las blancas, en el centro.',
    },
    [`${TRUNK} e4 g6`]: { comment: 'El alfil irá a g7, su mejor casilla.' },
    [`${TRUNK} e4 g6 f4`]: { comment: 'Las blancas preparan e5 con todos sus peones.' },
    [`${TRUNK} e4 g6 f4 Bg7 Bb5+`]: {
      comment: 'Molesta: …Bd7 pierde un tiempo y …Nbd7 permite e5. Lo mejor es …Nfd7.',
    },
  },
}
