// Apertura Réti: 1.Nf3 d5 2.c4

import type { OpeningData } from '../tree'

const TRUNK = 'Nf3 d5 c4'

export const reti: OpeningData = {
  id: 'reti',
  name: 'Apertura Réti',
  alias: 'Réti Opening',
  side: 'w',
  summary:
    'Una apertura hipermoderna: en lugar de ocupar el centro con peones, las blancas lo atacan desde lejos con el caballo, el peón de c y un alfil en g2.',
  lines: [
    {
      name: 'Con …e6',
      moves: `${TRUNK} e6 g3 Nf6 Bg2 Be7 O-O O-O b3 c5 Bb2 Nc6`,
      plan: 'Tus dos alfiles en fianchetto (g2 y b2) apuntan al centro y al flanco de rey negro. Juega e3 y d3 o d4 según convenga, Nc3 y Qc2. No tengas prisa: espera a que las negras se comprometan en el centro y golpéalo con cxd5 o d4.',
    },
    {
      name: 'Réti Aceptada',
      moves: `${TRUNK} dxc4 e3 Nf6 Bxc4 e6 O-O c5 b3 Nc6 Bb2`,
      plan: 'Has recuperado el peón con un desarrollo cómodo. Juega Qe2, Rd1 y d4 en el momento adecuado para abrir el centro, donde tus piezas están mejor colocadas.',
    },
    {
      name: 'Contra …d4',
      moves: `${TRUNK} d4 g3 Nc6 Bg2 e5 d3 Nf6 O-O Be7 e3`,
      plan: 'Las negras han ganado espacio con …d4: ataca ese peón. Juega exd4 y luego Re1 contra e5, o b4 para ganar espacio en el flanco de dama. Tu alfil de g2 se vuelve muy fuerte en cuanto la gran diagonal se abre.',
    },
  ],
  notes: {
    Nf3: { comment: 'Desarrolla el caballo, controla e5 y d4, y no compromete ningún peón.' },
    'Nf3 d5': { comment: 'Las negras ocupan el centro con un peón.' },
    [TRUNK]: {
      name: 'Apertura Réti',
      comment: 'Ataca el peón de d5 desde el flanco, como en el Gambito de Dama pero sin d4.',
    },
    [`${TRUNK} e6`]: { comment: 'Defiende d5 con solidez.' },
    [`${TRUNK} e6 g3`]: { comment: 'Prepara el fianchetto: el alfil irá a g2.' },
    [`${TRUNK} e6 g3 Nf6 Bg2 Be7 O-O O-O b3`]: {
      comment: 'El segundo fianchetto: el otro alfil irá a b2.',
    },
    [`${TRUNK} dxc4`]: { comment: 'Toma el peón, pero no podrá mantenerlo.' },
    [`${TRUNK} dxc4 e3`]: { comment: 'Abre la diagonal del alfil de f1 para recuperar en c4.' },
    [`${TRUNK} d4`]: { comment: 'Gana espacio y le quita c3 a tu caballo.' },
    [`${TRUNK} d4 g3 Nc6 Bg2 e5`]: {
      comment: 'Las negras forman un centro grande. Es como una Benoni con los colores invertidos.',
    },
  },
}
