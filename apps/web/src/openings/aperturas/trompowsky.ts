// Ataque Trompowsky: 1.d4 Nf6 2.Bg5

import type { OpeningData } from '../tree'

const TRUNK = 'd4 Nf6 Bg5'

export const trompowsky: OpeningData = {
  id: 'trompowsky',
  name: 'Ataque Trompowsky',
  alias: 'Trompowsky Attack',
  side: 'w',
  summary:
    'Las blancas sacan el alfil en la segunda jugada y amenazan doblar los peones negros con Bxf6. Evita mucha teoría de 1.d4 y lleva a posiciones poco conocidas por el rival.',
  lines: [
    {
      name: 'Con …Ne4',
      moves: `${TRUNK} Ne4 Bf4 c5 f3 Qa5+ c3 Nf6 Nd2 cxd4 Nb3 Qb6 Qxd4 Nc6 Qxb6 axb6`,
      plan: 'Se han cambiado las damas. Desarrolla con e4, Nd4 y Bb5, y apunta a los peones doblados de b. Tu ventaja es pequeña pero cómoda: el rival tiene debilidades fijas.',
    },
    {
      name: 'Con …e6',
      moves: `${TRUNK} e6 e4 h6 Bxf6 Qxf6 Nc3 d6 Qd2 g5 O-O-O Nc6`,
      plan: 'Las negras tienen los dos alfiles; tú, un centro fuerte y desarrollo. Juega f4 o Nf3 y Bb5, y empuja e5 cuando puedas para encerrar al alfil de g7.',
    },
    {
      name: 'Con …d5',
      moves: `${TRUNK} d5 Bxf6 exf6 e3 Bd6 c4 dxc4 Bxc4 O-O Nc3`,
      plan: 'Los peones doblados de f hacen al rey negro algo débil y frenan su mayoría de peones. Desarrolla con Nge2 y O-O; avanza tus peones del flanco de dama, donde tienes mayoría.',
    },
  ],
  notes: {
    d4: { comment: 'Ocupa el centro.' },
    [TRUNK]: {
      name: 'Ataque Trompowsky',
      comment: 'Amenaza Bxf6 para doblar los peones negros.',
    },
    [`${TRUNK} Ne4`]: { comment: 'El caballo esquiva el cambio y ataca al alfil.' },
    [`${TRUNK} Ne4 Bf4 c5 f3`]: { comment: 'Echa al caballo del centro.' },
    [`${TRUNK} Ne4 Bf4 c5 f3 Qa5+ c3 Nf6 Nd2 cxd4 Nb3`]: {
      comment: 'Gana un tiempo contra la dama y recupera el peón de d4.',
    },
    [`${TRUNK} e6 e4`]: {
      comment: 'Ocupa el centro y amenaza e5 contra el caballo, que está clavado.',
    },
    [`${TRUNK} e6 e4 h6 Bxf6`]: { comment: 'Cede el alfil a cambio de tiempo y centro.' },
    [`${TRUNK} d5 Bxf6`]: { comment: 'Ahora sí cambias: la estructura negra queda dañada.' },
  },
}
