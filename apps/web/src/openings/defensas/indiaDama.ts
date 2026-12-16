// Defensa India de Dama: 1.d4 Nf6 2.c4 e6 3.Nf3 b6

import type { OpeningData } from '../tree'

const TRUNK = 'd4 Nf6 c4 e6 Nf3 b6'

export const indiaDama: OpeningData = {
  id: 'india-dama',
  name: 'Defensa India de Dama',
  alias: "Queen's Indian Defense",
  side: 'b',
  summary:
    'Contra 3.Nf3, las negras sacan el alfil por b7 o a6 para vigilar e4. Muy sólida: piezas bien colocadas y pocas debilidades.',
  lines: [
    {
      name: 'Variante del Fianchetto',
      moves: `${TRUNK} g3 Ba6 b3 Bb4+ Bd2 Be7 Bg2 c6 Bc3 d5 Ne5 Nfd7 Nxd7 Nxd7 Nd2 O-O O-O`,
      plan: 'Posición sólida. Juega …Rc8 y …c5 o …b5 para abrir el flanco de dama. Tu alfil de a6 presiona c4; si las blancas lo defienden con e4, cambia en e4.',
    },
    {
      name: 'Variante Petrosian',
      moves: `${TRUNK} a3 Bb7 Nc3 d5 cxd5 Nxd5 Qc2 Nxc3 bxc3 Be7 e4 O-O Bd3 c5 O-O`,
      plan: 'Las blancas tienen un gran centro: atácalo con …cxd4, …Nc6 y …Rc8. Cuidado con su ataque al rey; tu alfil de b7 presiona e4 y ayuda a defender.',
    },
    {
      name: 'Contra e3',
      moves: `${TRUNK} e3 Bb7 Bd3 d5 O-O Bd6 Nc3 O-O b3 Nbd7 Bb2 a6`,
      plan: 'Posición simétrica y tranquila. Prepara …Ne4 y …f5 para controlar e4, o …c5 para abrir el centro.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 Nf6 c4 e6 Nf3': { comment: 'Las blancas evitan la Nimzo-India (no hay Nc3 que clavar).' },
    [TRUNK]: {
      name: 'Defensa India de Dama',
      comment: 'El alfil irá a b7 para controlar e4.',
    },
    [`${TRUNK} g3 Ba6`]: { comment: 'Ataca el peón de c4: las blancas tienen que defenderlo.' },
    [`${TRUNK} g3 Ba6 b3 Bb4+`]: { comment: 'El jaque desordena las piezas blancas.' },
    [`${TRUNK} a3`]: {
      name: 'Variante Petrosian',
      comment: 'Evita …Bb4 antes de jugar Nc3.',
    },
    [`${TRUNK} e3`]: { comment: 'Una forma tranquila de jugar con blancas.' },
  },
}
