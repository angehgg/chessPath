// Defensa Tarrasch: 1.d4 d5 2.c4 e6 3.Nc3 c5

import type { OpeningData } from '../tree'

const TRUNK = 'd4 d5 c4 e6 Nc3 c5'
const MAIN = `${TRUNK} cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7 O-O O-O`

export const tarrasch: OpeningData = {
  id: 'tarrasch',
  name: 'Defensa Tarrasch',
  alias: 'Tarrasch Defense',
  side: 'b',
  summary:
    'Las negras aceptan un peón aislado en d5 a cambio de piezas muy activas y desarrollo libre. Para quien prefiere actividad a solidez.',
  lines: [
    {
      name: 'Variante principal',
      moves: `${MAIN} Bg5 cxd4 Nxd4 h6 Be3 Re8`,
      plan: 'Tu peón aislado de d5 controla e4 y c4. Juega …Bg4 o …Bf8 y …Qd7, y busca ataque en el flanco de rey. Evita cambiar demasiadas piezas: el final sería malo para tu peón.',
    },
    {
      name: 'Con dxc5',
      moves: `${MAIN} dxc5 Bxc5 Bg5 d4 Bxf6 Qxf6 Nd5 Qd8`,
      plan: 'Tu peón de d4 corta el juego blanco y te da espacio. Desarrolla con …Re8, …Bg4 o …Bf5 y apoya d4. El caballo de d5 se echa con …Be6.',
    },
    {
      name: 'Contra e3',
      moves: `${TRUNK} e3 Nf6 Nf3 Nc6 cxd5 exd5 Be2 Be7 O-O O-O`,
      plan: 'Posición sencilla y sin problemas. Juega …Bf5 o …Bg4, …Re8 y …Rc8. Si las blancas cambian en c5, tendrás peones colgantes activos en c5 y d5.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 d5 c4': { name: 'Gambito de Dama', comment: 'Las blancas atacan tu peón de d5.' },
    [TRUNK]: {
      name: 'Defensa Tarrasch',
      comment: 'Golpeas el centro en seguida, aunque te quede un peón aislado.',
    },
    [`${TRUNK} cxd5 exd5`]: {
      comment: 'Tu alfil de c8 ya tiene salida. A cambio, d5 puede quedarse aislado.',
    },
    [`${TRUNK} cxd5 exd5 Nf3 Nc6 g3`]: {
      comment: 'El alfil de g2 presionará tu peón de d5.',
    },
    [`${MAIN} dxc5 Bxc5 Bg5 d4`]: { comment: 'Gana espacio y echa al caballo de c3.' },
  },
}
