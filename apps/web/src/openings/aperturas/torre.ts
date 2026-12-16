// Ataque Torre: 1.d4 Nf6 2.Nf3 e6 3.Bg5

import type { OpeningData } from '../tree'

export const torre: OpeningData = {
  id: 'torre',
  name: 'Ataque Torre',
  alias: 'Torre Attack',
  side: 'w',
  summary:
    'Un sistema tranquilo: Nf3, Bg5, e3, Nbd2 y Bd3. El alfil de g5 clava el caballo de f6 y la ruptura e4 llega cuando todo está preparado.',
  lines: [
    {
      name: 'Contra …e6',
      moves: 'd4 Nf6 Nf3 e6 Bg5 c5 e3 h6 Bh4 Be7 c3 b6 Nbd2 Bb7 Bd3',
      plan: 'Enroca, juega Qe2 y prepara e4 para ganar el centro. Si las negras juegan …d5, el plan sigue igual con Ne5 y f4.',
    },
    {
      name: 'Contra …g6',
      moves: 'd4 Nf6 Nf3 g6 Bg5 Bg7 Nbd2 d5 e3 O-O Bd3 Nbd7 O-O c5 c3',
      plan: 'Posición sólida y equilibrada. Juega Re1 y e4 para abrir el centro; tu alfil de g5 puede volver a h4 o f4 si lo molestan.',
    },
    {
      name: 'Contra …d5',
      moves: 'd4 Nf6 Nf3 d5 Bg5 e6 e3 Be7 Nbd2 Nbd7 Bd3 c5 c3 b6 O-O Bb7 Ne5',
      plan: 'El caballo de e5 es muy fuerte. Juega f4 y Rf3 para atacar en el flanco de rey, como en el Colle-Zukertort.',
    },
  ],
  notes: {
    d4: { comment: 'Ocupa el centro.' },
    'd4 Nf6 Nf3': { comment: 'Desarrollo flexible: aún no decides dónde va el peón de c.' },
    'd4 Nf6 Nf3 e6 Bg5': {
      name: 'Ataque Torre',
      comment: 'Clava el caballo de f6 contra la dama.',
    },
    'd4 Nf6 Nf3 e6 Bg5 c5 e3 h6 Bh4': {
      comment: 'Mantiene la clavada en lugar de cambiar el alfil.',
    },
    'd4 Nf6 Nf3 g6 Bg5': { comment: 'El mismo plan contra el fianchetto.' },
    'd4 Nf6 Nf3 d5 Bg5': { comment: 'Con …d5 la posición se parece a un Colle.' },
    'd4 Nf6 Nf3 d5 Bg5 e6 e3 Be7 Nbd2 Nbd7 Bd3 c5 c3 b6 O-O Bb7 Ne5': {
      comment: 'Un caballo fuerte en el centro, base del ataque.',
    },
  },
}
