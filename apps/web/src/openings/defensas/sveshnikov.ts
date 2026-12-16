// Siciliana Sveshnikov: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e5

import type { OpeningData } from '../tree'

const TRUNK = 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6'
const MAIN = `${TRUNK} Bg5 a6 Na3 b5`

export const sveshnikov: OpeningData = {
  id: 'sveshnikov',
  name: 'Siciliana Sveshnikov',
  alias: 'Variante Pelikan',
  side: 'b',
  summary:
    'Una Siciliana muy activa: …e5 echa al caballo del centro a cambio de un agujero en d5. Las negras obtienen los dos alfiles y juego dinámico.',
  lines: [
    {
      name: 'Variante principal',
      moves: `${MAIN} Bxf6 gxf6 Nd5 f5`,
      plan: 'Tu estructura está rota, pero tienes los dos alfiles y el centro. Juega …Bg7, …O-O, …Be6 y …f4 o …fxe4; el caballo de a3 está fuera de juego y tardará en volver.',
    },
    {
      name: 'Con …Be7',
      moves: `${MAIN} Nd5 Be7 Bxf6 Bxf6 c3 O-O Nc2 Bg5`,
      plan: 'Estructura de peones intacta y tu alfil de casillas negras, que era el malo, ahora está activo en g5. Juega …Rb8, …a5 y …b4 para presionar en el flanco de dama, o …Ne7 para cambiar el caballo de d5.',
    },
    {
      name: 'Con 8.Nd5',
      moves: `${TRUNK} Nd5 Nxd5 exd5 Nb8 c4 Be7`,
      plan: 'Las blancas tienen espacio en el flanco de dama; tú, en el de rey. Juega …O-O, …Nd7 y …f5 para atacar con tus peones del flanco de rey.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 c5': { name: 'Defensa Siciliana', comment: 'Controlas d4 desde el flanco.' },
    'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5': {
      name: 'Siciliana Sveshnikov',
      comment: 'Echa al caballo del centro, aunque debilites d5.',
    },
    [TRUNK]: { comment: 'Tapa la columna d y protege e5. Ahora el caballo de b5 no tiene futuro.' },
    [MAIN]: { comment: 'El caballo de a3 está fuera de juego.' },
    [`${MAIN} Bxf6 gxf6`]: {
      comment: 'Peones doblados, pero controlas e5 y f5 y tienes los dos alfiles.',
    },
    [`${MAIN} Nd5 Be7`]: { comment: 'Prepara cambiar el alfil malo por el de g5.' },
    [`${TRUNK} Nd5`]: { comment: 'Las blancas ocupan d5 de inmediato.' },
  },
}
