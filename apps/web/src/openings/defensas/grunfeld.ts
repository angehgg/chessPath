// Defensa Grünfeld: 1.d4 Nf6 2.c4 g6 3.Nc3 d5

import type { OpeningData } from '../tree'

const TRUNK = 'd4 Nf6 c4 g6 Nc3 d5'

export const grunfeld: OpeningData = {
  id: 'grunfeld',
  name: 'Defensa Grünfeld',
  side: 'b',
  summary:
    'Las negras dejan que las blancas construyan un gran centro de peones para destruirlo después con …c5, el alfil de g7 y presión de piezas.',
  lines: [
    {
      name: 'Variante del Cambio',
      moves: `${TRUNK} cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Be3 Qa5 Qd2 O-O Rc1`,
      plan: 'Ataca el centro blanco con todo: …Nc6, …Bg4 y …Rd8 contra d4. Si las blancas cambian en c5, su peón de e4 quedará solo. Los cambios de piezas te favorecen.',
    },
    {
      name: 'Sistema Ruso',
      moves: `${TRUNK} Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4 Bg4 Be3 Nfd7`,
      plan: 'El caballo va a b6 para echar a la dama blanca. Luego …Nc6 y …Bxf3 para presionar d4. El alfil de g7 apunta a d4: es tu pieza más importante.',
    },
    {
      name: 'Con Bf4',
      moves: `${TRUNK} Bf4 Bg7 e3 c5 dxc5 Qa5 Rc1 dxc4 Bxc4 O-O`,
      plan: 'Has sacrificado temporalmente un peón: lo recuperarás en c5. Juega …Rd8 y …Nc6, y aprovecha que el rey blanco aún no ha enrocado para abrir la columna d.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 Nf6 c4 g6': { comment: 'Preparas el fianchetto.' },
    [TRUNK]: {
      name: 'Defensa Grünfeld',
      comment: 'Ofreces el cambio en el centro: si las blancas lo aceptan, harán un gran centro.',
    },
    [`${TRUNK} cxd5 Nxd5 e4`]: {
      comment: 'Las blancas echan al caballo y ocupan el centro.',
    },
    [`${TRUNK} cxd5 Nxd5 e4 Nxc3 bxc3`]: {
      comment: 'Centro enorme (c3, d4, e4). Ahora empieza el ataque negro.',
    },
    [`${TRUNK} cxd5 Nxd5 e4 Nxc3 bxc3 Bg7`]: { comment: 'El alfil ya presiona d4 y c3.' },
    [`${TRUNK} cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5`]: { comment: 'La ruptura clave contra d4.' },
    [`${TRUNK} Nf3 Bg7 Qb3`]: { comment: 'Presiona d5 con la dama.' },
    [`${TRUNK} Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4`]: {
      comment: 'Las blancas tienen el centro, pero su dama está expuesta.',
    },
    [`${TRUNK} Bf4`]: { comment: 'Las blancas presionan c7 y evitan el cambio en d5.' },
  },
}
