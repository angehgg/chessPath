// Apertura Catalana: 1.d4 Nf6 2.c4 e6 3.g3 d5 4.Bg2

import type { OpeningData } from '../tree'

const TRUNK = 'd4 Nf6 c4 e6 g3 d5 Bg2'

export const catalana: OpeningData = {
  id: 'catalana',
  name: 'Apertura Catalana',
  alias: 'Catalan Opening',
  side: 'w',
  summary:
    'Gambito de Dama con el alfil en g2. Ese alfil presiona d5 y la gran diagonal hasta b7: las negras tardan mucho en desarrollar su flanco de dama.',
  lines: [
    {
      name: 'Catalana Abierta',
      moves: `${TRUNK} Be7 Nf3 O-O O-O dxc4 Qc2 a6 Qxc4 b5 Qc2 Bb7 Bd2`,
      plan: 'Has recuperado el peón y tu alfil de g2 choca con el de b7. Juega Rc1, Ba5 o Bf4 y Nbd2: presiona la columna c (el peón de c7 está retrasado) y los peones de a6 y b5, que son un blanco.',
    },
    {
      name: 'Catalana Cerrada',
      moves: `${TRUNK} Be7 Nf3 O-O O-O Nbd7 Qc2 c6 Nbd2 b6 e4 Bb7 b3`,
      plan: 'Con e4 has ganado espacio en el centro. Juega Bb2 y torres a d1 y e1. Si las negras cambian en e4, recaptura con el caballo y tendrás la iniciativa; si no, e5 te da más espacio aún.',
    },
    {
      name: 'Con …Bb4+',
      moves: `${TRUNK} Bb4+ Bd2 Be7 Nf3 O-O O-O c6 Qc2 b6 Bf4 Ba6`,
      plan: 'El alfil de d2 vuelve a su mejor casilla, f4. Juega Nbd2, Rd1 y e4 para ampliar el centro. Si el alfil negro de a6 presiona c4, defiéndelo con b3 o Nbd2.',
    },
  ],
  notes: {
    d4: { comment: 'Ocupa el centro.' },
    'd4 Nf6 c4': { comment: 'Gana espacio en el flanco de dama y vigila d5.' },
    'd4 Nf6 c4 e6 g3': {
      name: 'Apertura Catalana',
      comment: 'La idea catalana: el alfil irá a g2 y apuntará a d5 y b7.',
    },
    [TRUNK]: { comment: 'El alfil ya presiona d5 por la gran diagonal.' },
    [`${TRUNK} Be7 Nf3 O-O O-O dxc4`]: {
      name: 'Catalana Abierta',
      comment: 'Las negras toman el peón. Las blancas no se apresuran a recuperarlo.',
    },
    [`${TRUNK} Be7 Nf3 O-O O-O dxc4 Qc2`]: {
      comment: 'La dama recuperará el peón de c4 sin perder tiempo.',
    },
    [`${TRUNK} Be7 Nf3 O-O O-O Nbd7`]: {
      name: 'Catalana Cerrada',
      comment: 'Las negras mantienen d5. El juego será más lento.',
    },
    [`${TRUNK} Be7 Nf3 O-O O-O Nbd7 Qc2 c6 Nbd2 b6 e4`]: {
      comment: 'La ruptura central típica de la Catalana Cerrada.',
    },
    [`${TRUNK} Bb4+`]: { comment: 'Las negras cambian el orden con un jaque.' },
  },
}
