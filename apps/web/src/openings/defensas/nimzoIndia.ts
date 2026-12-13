// Defensa Nimzo-India: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4

import type { OpeningData } from '../tree'

const TRUNK = 'd4 Nf6 c4 e6 Nc3 Bb4'

export const nimzoIndia: OpeningData = {
  id: 'nimzo-india',
  name: 'Defensa Nimzo-India',
  side: 'b',
  summary:
    'Las negras clavan el caballo de c3 para impedir e4. Muy flexible: a menudo cambian el alfil por el caballo y dejan a las blancas con peones doblados.',
  lines: [
    {
      name: 'Variante Rubinstein',
      moves: `${TRUNK} e3 O-O Bd3 d5 Nf3 c5 O-O Nc6 a3 Bxc3 bxc3`,
      plan: 'Las blancas tienen los dos alfiles y peones doblados en c. Juega …dxc4 y …Qc7 para presionar c4 y preparar …e5. Cierra la posición: así los caballos valen más que los alfiles.',
    },
    {
      name: 'Variante Clásica (Qc2)',
      moves: `${TRUNK} Qc2 O-O a3 Bxc3+ Qxc3 b6 Bg5 Bb7 f3 h6 Bh4 d5`,
      plan: 'Las blancas tienen los dos alfiles y estructura sana. Juega …Nbd7, …c5 y …Rc8 para abrir el juego y aprovechar tu ventaja en desarrollo antes de que los alfiles se hagan fuertes.',
    },
    {
      name: 'India de Dama',
      moves: 'd4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O Nc3 Ne4',
      plan: 'Si las blancas evitan Nc3, tu alfil de b7 controla e4. Cambia el caballo de c3 con …Nxc3, juega …d6, …Nd7 y …f5 para mantener el control de e4.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 Nf6': { comment: 'Controla e4 sin comprometer peones.' },
    'd4 Nf6 c4 e6': { comment: 'Abre la diagonal del alfil de f8.' },
    'd4 Nf6 c4 e6 Nc3': { comment: 'Las blancas preparan e4.' },
    [TRUNK]: {
      name: 'Defensa Nimzo-India',
      comment: 'Clava el caballo que preparaba e4. Las negras controlan el centro con piezas.',
    },
    [`${TRUNK} e3`]: { comment: 'Desarrollo tranquilo: el alfil de f1 irá a d3.' },
    [`${TRUNK} e3 O-O Bd3 d5`]: { comment: 'Ocupas el centro con un peón.' },
    [`${TRUNK} e3 O-O Bd3 d5 Nf3 c5`]: { comment: 'Ataca d4: típica ruptura en estas posiciones.' },
    [`${TRUNK} Qc2`]: {
      comment: 'Retomará en c3 con la dama para evitar los peones doblados.',
    },
    [`${TRUNK} Qc2 O-O a3 Bxc3+ Qxc3 b6`]: {
      comment: 'El alfil de c8 irá a b7 para controlar e4.',
    },
    'd4 Nf6 c4 e6 Nf3': { comment: 'Las blancas evitan la clavada.' },
    'd4 Nf6 c4 e6 Nf3 b6': {
      name: 'Defensa India de Dama',
      comment: 'El alfil irá a b7 para vigilar e4 por la gran diagonal.',
    },
  },
}
