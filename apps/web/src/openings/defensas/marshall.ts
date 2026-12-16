// Ataque Marshall y Española Cerrada con negras: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 … 8.c3 d5

import type { OpeningData } from '../tree'

const CLOSED = 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3'
const MARSHALL = `${CLOSED} O-O c3 d5`

export const marshall: OpeningData = {
  id: 'marshall',
  name: 'Ataque Marshall',
  alias: 'Contra la Española Cerrada',
  side: 'b',
  summary:
    'Contra la Española Cerrada, las negras sacrifican un peón para lanzar un ataque contra el rey blanco. Muy respetado en la élite: la compensación es duradera.',
  lines: [
    {
      name: 'Ataque Marshall',
      moves: `${MARSHALL} exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1 Qh4 g3 Qh3 Be3 Bg4 Qd3 Rae8 Nd2 Re6`,
      plan: 'La torre irá a h6 o f6 para atacar. Juega …f5, …f4 y …Rfe8; tus piezas apuntan al rey blanco y sus piezas del flanco de dama aún no han salido. No tengas prisa por recuperar el peón.',
    },
    {
      name: 'Variante Chigorin',
      moves: `${CLOSED} d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7 Nbd2 cxd4 cxd4 Nc6`,
      plan: 'Presiona d4 con …Nc6, …Bb7 y …Rac8. La columna c es tuya. Si las blancas juegan d5, el caballo irá a b4 contra el alfil de c2.',
    },
    {
      name: 'Anti-Marshall con a4',
      moves: `${CLOSED} O-O a4 Bb7 d3 d6 Nc3 b4 Nd5 Na5`,
      plan: 'Cambia el alfil de b3 con …Nxb3 para tener los dos alfiles. Después juega …c6 para echar al caballo de d5 y prepara …d5.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 e5 Nf3 Nc6 Bb5 a6': { comment: 'Pregúntale al alfil qué quiere hacer.' },
    'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7': {
      comment: 'Desarrollo tranquilo: preparas el enroque.',
    },
    [CLOSED]: { comment: 'La Española Cerrada: el alfil de b3 apunta a f7.' },
    [MARSHALL]: {
      name: 'Ataque Marshall',
      comment: 'Ofreces el peón de e5 para abrir líneas contra el rey blanco.',
    },
    [`${MARSHALL} exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6`]: {
      comment: 'Refuerza el caballo de d5: tus piezas van todas hacia el rey blanco.',
    },
    [`${MARSHALL} exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1 Qh4`]: {
      comment: 'La dama amenaza mate en h2.',
    },
    [`${CLOSED} d6`]: {
      name: 'Variante Chigorin',
      comment: 'Si no quieres sacrificar el peón, la Cerrada clásica.',
    },
    [`${CLOSED} d6 c3 O-O h3 Na5`]: { comment: 'Echa al alfil de su diagonal hacia f7.' },
    [`${CLOSED} O-O a4`]: {
      name: 'Anti-Marshall',
      comment: 'Las blancas evitan el gambito atacando tu flanco de dama.',
    },
  },
}
