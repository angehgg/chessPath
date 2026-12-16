// Defensa Bogo-India: 1.d4 Nf6 2.c4 e6 3.Nf3 Bb4+

import type { OpeningData } from '../tree'

const TRUNK = 'd4 Nf6 c4 e6 Nf3 Bb4+'

export const bogoIndia: OpeningData = {
  id: 'bogo-india',
  name: 'Defensa Bogo-India',
  alias: 'Bogo-Indian Defense',
  side: 'b',
  summary:
    'Un jaque sencillo y sólido contra 3.Nf3. Las negras cambian el alfil por una pieza menor y montan su centro con …d6 y …e5.',
  lines: [
    {
      name: 'Con …Qe7',
      moves: `${TRUNK} Bd2 Qe7 g3 Nc6 Bg2 Bxd2+ Nbxd2 d6 O-O a5 e4 e5 d5 Nb8`,
      plan: 'Centro cerrado. Juega …Na6–c5 para colocar un caballo fuerte, …O-O y …Bg4. Si las blancas juegan b4, responde con …a5 cambiando peones o con …b6.',
    },
    {
      name: 'Cambio de alfiles',
      moves: `${TRUNK} Bd2 Bxd2+ Qxd2 O-O Nc3 d5 e3 Nbd7 Rc1 c6 Bd3 dxc4 Bxc4 e5`,
      plan: 'Has liberado tu centro con …e5. Juega …exd4 o …Qe7 y …e4; el alfil de c8 saldrá por g4 o f5. Posición equilibrada y cómoda.',
    },
    {
      name: 'Contra Nbd2',
      moves: `${TRUNK} Nbd2 O-O a3 Be7 e4 d5 e5 Nfd7 Bd3 c5`,
      plan: 'Las blancas tienen espacio. Ataca su centro con …c5, …Nc6 y …f6. Tu rey está seguro y sus peones de d4 y e5 serán un blanco.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 Nf6 c4 e6 Nf3': { comment: 'Las blancas evitan la clavada de la Nimzo-India.' },
    [TRUNK]: {
      name: 'Defensa Bogo-India',
      comment: 'Desarrolla con jaque y prepara el enroque.',
    },
    [`${TRUNK} Bd2 Qe7`]: {
      comment: 'Defiende el alfil y prepara …e5 sin cambiar todavía.',
    },
    [`${TRUNK} Bd2 Qe7 g3 Nc6 Bg2 Bxd2+`]: {
      comment: 'Cambia antes de que el alfil se quede fuera de juego.',
    },
    [`${TRUNK} Bd2 Bxd2+`]: { comment: 'Simplifica: cambias tu alfil por el suyo.' },
    [`${TRUNK} Nbd2`]: { comment: 'Las blancas se cubren con el caballo para no ceder el alfil.' },
  },
}
