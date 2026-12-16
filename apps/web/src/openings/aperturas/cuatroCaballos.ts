// Apertura de los Cuatro Caballos: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6

import type { OpeningData } from '../tree'

const TRUNK = 'e4 e5 Nf3 Nc6 Nc3 Nf6'

export const cuatroCaballos: OpeningData = {
  id: 'cuatro-caballos',
  name: 'Apertura de los Cuatro Caballos',
  alias: 'Four Knights Game',
  side: 'w',
  summary:
    'Los cuatro caballos salen primero. Es sencilla, sólida y muy didáctica: desarrollo natural, control del centro y enroque rápido.',
  lines: [
    {
      name: 'Variante Española',
      moves: `${TRUNK} Bb5 Bb4 O-O O-O d3 d6 Bg5 Bxc3 bxc3 Qe7 Re1 Nd8 d4 Ne6 Bc1`,
      plan: 'Tienes los dos alfiles y un centro fuerte. Juega Bf1, g3 y Bg2, o a4 y Ba3 para activar los alfiles. Abre el juego con dxe5 cuando te convenga.',
    },
    {
      name: 'Variante Escocesa',
      moves: `${TRUNK} d4 exd4 Nxd4 Bb4 Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O O-O Bg5 c6`,
      plan: 'Las negras tienen el centro de peones; tú, piezas activas. Juega Qf3 y Rae1 o Ne2–d4 para bloquear d5, y presiona sus peones del flanco de dama.',
    },
    {
      name: 'Defensa Rubinstein',
      moves: `${TRUNK} Bb5 Nd4 Ba4 Bc5 Nxe5 O-O Nd3 Bb6 e5 Ne8 Nd5 d6 Ne3`,
      plan: 'Tienes un peón de ventaja; las negras, actividad. Juega c3 para echar al caballo de d4, enroca y desarrolla con cuidado. Devolver el peón para quitar presión está bien si simplificas.',
    },
  ],
  notes: {
    e4: { comment: 'Ocupa el centro.' },
    'e4 e5 Nf3': { comment: 'Desarrolla atacando e5.' },
    'e4 e5 Nf3 Nc6 Nc3': { comment: 'Desarrollo sencillo: defiende e4 con el caballo.' },
    [TRUNK]: {
      name: 'Apertura de los Cuatro Caballos',
      comment: 'Los cuatro caballos ya están fuera.',
    },
    [`${TRUNK} Bb5`]: { comment: 'Como en la Española: presión sobre el caballo de c6.' },
    [`${TRUNK} Bb5 Bb4 O-O O-O d3 d6 Bg5`]: {
      comment: 'Clava el caballo de f6: una idea clave de esta variante.',
    },
    [`${TRUNK} d4`]: {
      name: 'Variante Escocesa',
      comment: 'Abre el centro, como en la Apertura Escocesa.',
    },
    [`${TRUNK} Bb5 Nd4`]: {
      name: 'Defensa Rubinstein',
      comment: 'Contraataque: las negras ofrecen el peón de e5 a cambio de actividad.',
    },
  },
}
