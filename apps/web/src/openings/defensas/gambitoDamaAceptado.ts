// Gambito de Dama Aceptado: 1.d4 d5 2.c4 dxc4

import type { OpeningData } from '../tree'

const TRUNK = 'd4 d5 c4 dxc4'

export const gambitoDamaAceptado: OpeningData = {
  id: 'gambito-dama-aceptado',
  name: 'Gambito de Dama Aceptado',
  alias: "Queen's Gambit Accepted",
  side: 'b',
  summary:
    'Las negras toman el peón de c4 y lo devuelven a cambio de desarrollo libre. Un clásico: nada de piezas encerradas y un plan claro con …c5.',
  lines: [
    {
      name: 'Variante Clásica',
      moves: `${TRUNK} Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6 a4 Nc6 Qe2 cxd4 Rd1 Be7 exd4 O-O Nc3`,
      plan: 'Las blancas tienen un peón aislado en d4. Bloquéalo con un caballo en d5, cambia piezas y presiona el peón con …Nb4–d5, …Qd6 y torres a la columna d.',
    },
    {
      name: 'Contra e4',
      moves: `${TRUNK} e4 e5 Nf3 exd4 Bxc4 Nc6 O-O Be6 Bxe6 fxe6 Qb3 Qd7 Qxb7 Rb8 Qa6 Nf6`,
      plan: 'Las blancas han recuperado un peón, pero tú tienes el peón de d4 y desarrollo. Juega …Bd6 y …O-O: la columna f es tuya y el peón de e4 será un blanco.',
    },
    {
      name: 'Contra e3',
      moves: `${TRUNK} e3 e5 Bxc4 exd4 exd4 Nf6 Nf3 Be7 O-O O-O`,
      plan: 'Las blancas tienen el peón aislado. Juega …Nbd7–b6, …c6 y …Nbd5 para bloquear la casilla delante de él. Cambia piezas menores: el final te favorece.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 d5 c4': { name: 'Gambito de Dama', comment: 'Las blancas atacan tu peón de d5.' },
    [TRUNK]: {
      name: 'Gambito de Dama Aceptado',
      comment: 'Tomas el peón. No intentes defenderlo: es mejor desarrollarte.',
    },
    [`${TRUNK} Nf3 Nf6 e3 e6 Bxc4 c5`]: {
      comment: 'El golpe típico contra el centro blanco.',
    },
    [`${TRUNK} Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6`]: {
      comment: 'Prepara …b5 para echar al alfil de c4.',
    },
    [`${TRUNK} e4`]: { comment: 'Las blancas ocupan todo el centro.' },
    [`${TRUNK} e4 e5`]: {
      comment: 'Contraataque inmediato: no dejes que el centro blanco crezca.',
    },
    [`${TRUNK} e3 e5`]: {
      comment: 'La misma idea: golpe central antes de que las blancas se asienten.',
    },
  },
}
