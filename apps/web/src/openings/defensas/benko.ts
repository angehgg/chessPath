// Gambito Benko: 1.d4 Nf6 2.c4 c5 3.d5 b5

import type { OpeningData } from '../tree'

const TRUNK = 'd4 Nf6 c4 c5 d5 b5'

export const benko: OpeningData = {
  id: 'benko',
  name: 'Gambito Benko',
  alias: 'Gambito Volga',
  side: 'b',
  summary:
    'Las negras dan un peón para abrir las columnas a y b. La compensación es duradera: presión sobre el flanco de dama blanco incluso en el final.',
  lines: [
    {
      name: 'Aceptado',
      moves: `${TRUNK} cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1 g6 g3 Bg7 Kg2 O-O Nf3 Nbd7 h3 Qa5 Re1 Rfb8`,
      plan: 'Tus torres en a8 y b8 y el alfil de g7 presionan a2 y b2. Juega …Ne8–c7–b5 o …Nb6 y cambia piezas: cuanto más se simplifique, más fuerte será tu presión.',
    },
    {
      name: 'Con 5.f3',
      moves: `${TRUNK} cxb5 a6 f3 e6 e4 exd5 e5 Qe7 Qe2 Ng8 Nc3 Bb7`,
      plan: 'Las blancas tienen un centro extraño. Juega …c4 y …Nc6 para atacar e5; tu alfil de b7 presiona d5. Desarrolla deprisa: el rey blanco está en el centro.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 Nf6 c4 c5 d5': { comment: 'Las blancas ganan espacio.' },
    [TRUNK]: {
      name: 'Gambito Benko',
      comment: 'Ofreces un peón para abrir el flanco de dama.',
    },
    [`${TRUNK} cxb5 a6`]: { comment: 'Ofreces otro peón: lo importante son las columnas.' },
    [`${TRUNK} cxb5 a6 bxa6 Bxa6`]: {
      comment: 'Columnas a y b abiertas y el alfil en a6. Ya estás desarrollado.',
    },
    [`${TRUNK} cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1`]: {
      comment: 'Las blancas han perdido el enroque.',
    },
    [`${TRUNK} cxb5 a6 f3`]: { comment: 'Las blancas rechazan el segundo peón y refuerzan e4.' },
  },
}
