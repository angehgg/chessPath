// Defensa Philidor: 1.e4 e5 2.Nf3 d6

import type { OpeningData } from '../tree'

const TRUNK = 'e4 e5 Nf3 d6'
const HANHAM = `${TRUNK} d4 Nf6 Nc3 Nbd7`

export const philidor: OpeningData = {
  id: 'philidor',
  name: 'Defensa Philidor',
  alias: 'Philidor Defense',
  side: 'b',
  summary:
    'Las negras defienden e5 con un peón y montan una fortaleza sólida. Algo pasiva, pero muy fácil de entender: un centro firme y un plan claro.',
  lines: [
    {
      name: 'Variante Hanham',
      moves: `${HANHAM} Bc4 Be7 O-O O-O Re1 c6 a4 b6`,
      plan: 'Mantén el peón de e5 a toda costa. Juega …Bb7, …Qc7 y …Rfe8; prepara …b5 o …exd4 seguido de …Re8 para presionar e4. Paciencia: tu posición no tiene debilidades.',
    },
    {
      name: 'Variante del Cambio',
      moves: `${TRUNK} d4 exd4 Nxd4 Nf6 Nc3 Be7 Be2 O-O O-O Re8 f3 c6`,
      plan: 'Las blancas tienen más espacio, pero tú no tienes debilidades. Juega …d5 cuando puedas para liberar el juego; si no, …Nbd7, …Bf8 y presión sobre e4.',
    },
    {
      name: 'Contra Bc4',
      moves: `${TRUNK} Bc4 Be7 d4 exd4 Nxd4 Nf6 Nc3 O-O O-O Re8`,
      plan: 'Igual que en la Variante del Cambio: presiona e4 con …Bf8, …Nbd7 y …Ne5, y busca …d5. El alfil de c4 no tiene objetivos si f7 está bien defendido.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 e5 Nf3': { comment: 'Las blancas atacan e5.' },
    [TRUNK]: {
      name: 'Defensa Philidor',
      comment: 'Defiende e5 con un peón. Cierra al alfil de f8, pero es muy sólido.',
    },
    [`${TRUNK} d4`]: { comment: 'Las blancas atacan e5 otra vez.' },
    [`${TRUNK} d4 Nf6`]: {
      comment: 'Ataca e4 antes de defender e5. El orden de jugadas importa.',
    },
    [HANHAM]: {
      name: 'Variante Hanham',
      comment: 'El caballo defiende e5 por tercera vez: el centro aguanta.',
    },
    [`${HANHAM} Bc4 Be7`]: {
      comment: 'Cuidado con f7: no juegues …h6 ni descuides esa casilla.',
    },
    [`${TRUNK} d4 exd4`]: { comment: 'Cede el centro para jugar con piezas.' },
  },
}
