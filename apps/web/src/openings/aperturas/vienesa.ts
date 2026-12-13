// Apertura Vienesa: 1.e4 e5 2.Nc3

import type { OpeningData } from '../tree'

const TRUNK = 'e4 e5 Nc3'

export const vienesa: OpeningData = {
  id: 'vienesa',
  name: 'Apertura Vienesa',
  side: 'w',
  summary:
    'Las blancas desarrollan primero el caballo de dama para preparar f4, como un Gambito de Rey más seguro. Flexible: puede ser tranquila o muy agresiva.',
  lines: [
    {
      name: 'Gambito Vienés',
      moves: `${TRUNK} Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3`,
      plan: 'Tienes más espacio y el peón de e5. Enroca, juega Qe1 o Qe2 y lleva la dama al flanco de rey (Qh4 o Qg3). Si el caballo de e4 se cambia, la columna f abierta es tuya.',
    },
    {
      name: 'Con Bc4 y f4',
      moves: `${TRUNK} Nc6 Bc4 Nf6 d3 Bc5 f4 d6 Nf3`,
      plan: 'Es un Gambito de Rey rehusado con todo desarrollado. Si las negras no cambian en f4, juega f5 para ganar espacio. Enroca y vigila el alfil de c5, que impide el enroque mientras mire a g1.',
    },
    {
      name: 'Con fianchetto',
      moves: `${TRUNK} Nf6 g3 d5 exd5 Nxd5 Bg2 Nxc3 bxc3 Bd6 Nf3 O-O O-O`,
      plan: 'Tu alfil de g2 apunta al flanco de dama negro. Usa la columna b abierta con Rb1, prepara d4 para quitar el peón de e5 y no tengas miedo de tus peones doblados: controlan el centro.',
    },
  ],
  notes: {
    e4: { comment: 'Ocupa el centro.' },
    [TRUNK]: {
      name: 'Apertura Vienesa',
      comment: 'El caballo controla d5 y defiende e4, y deja libre el peón de f para avanzar.',
    },
    [`${TRUNK} Nf6`]: { comment: 'Ataca e4 y desarrolla: la respuesta más activa.' },
    [`${TRUNK} Nf6 f4`]: { comment: 'El gambito: ataca e5 para ganar el centro.' },
    [`${TRUNK} Nf6 f4 d5`]: {
      comment: 'Las negras contraatacan en el centro: la mejor respuesta.',
    },
    [`${TRUNK} Nf6 f4 d5 fxe5 Nxe4`]: {
      comment: 'El caballo se instala en e4. Las blancas tienen espacio; las negras, actividad.',
    },
    [`${TRUNK} Nc6 Bc4`]: { comment: 'El alfil a c4, mirando a f7, antes de f4.' },
    [`${TRUNK} Nc6 Bc4 Nf6 d3`]: { comment: 'Defiende e4 y prepara f4 sin riesgos.' },
    [`${TRUNK} Nf6 g3`]: { comment: 'Plan tranquilo: el alfil irá a g2.' },
  },
}
