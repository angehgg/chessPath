// Gambito Smith-Morra contra la Siciliana: 1.e4 c5 2.d4 cxd4 3.c3

import type { OpeningData } from '../tree'

const TRUNK = 'e4 c5 d4 cxd4 c3'
const ACCEPTED = `${TRUNK} dxc3 Nxc3`

export const smithMorra: OpeningData = {
  id: 'smith-morra',
  name: 'Gambito Smith-Morra',
  alias: 'Morra Gambit',
  side: 'w',
  summary:
    'Un peón a cambio de desarrollo rápido y columnas abiertas contra la Siciliana. Ideal para aprender a jugar con la iniciativa.',
  lines: [
    {
      name: 'Aceptado: Variante Clásica',
      moves: `${ACCEPTED} Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1 e5 h3`,
      plan: 'Tienes un peón menos, pero las columnas c y d son tuyas. Juega Be3 y Rac1, y busca Nd5 o Nb5 con presión sobre d6. No dejes que las negras se desarrollen tranquilas.',
    },
    {
      name: 'Aceptado con …e6 y …a6',
      moves: `${ACCEPTED} e6 Nf3 a6 Bc4 b5 Bb3 d6 O-O Nf6 Qe2 Be7 Rd1`,
      plan: 'Ataca el peón retrasado de d6 por la columna d. Juega Bf4 y Rac1, y prepara e5 para abrir el juego contra el rey negro, que aún no ha enrocado.',
    },
    {
      name: 'Declinado con …Nf6',
      moves: `${TRUNK} Nf6 e5 Nd5 cxd4 d6 Nf3 Nc6 Bc4 Nb6 Bb5`,
      plan: 'Es una Alapin con el peón aislado en d4. Enroca, desarrolla con Nc3 y Be3, y usa tu ventaja de espacio.',
    },
  ],
  notes: {
    e4: { comment: 'Ocupa el centro.' },
    'e4 c5 d4': { comment: 'Golpea el centro en seguida.' },
    [TRUNK]: {
      name: 'Gambito Smith-Morra',
      comment: 'Ofreces un peón para desarrollar deprisa.',
    },
    [ACCEPTED]: {
      comment: 'Ya tienes un caballo fuera y tus alfiles tienen las diagonales libres.',
    },
    [`${ACCEPTED} Nc6 Nf3 d6 Bc4`]: { comment: 'El alfil apunta a f7.' },
    [`${ACCEPTED} Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1`]: {
      comment: 'La torre presiona el peón de d6 por la columna abierta.',
    },
    [`${TRUNK} Nf6`]: { comment: 'Las negras rechazan el peón.' },
  },
}
