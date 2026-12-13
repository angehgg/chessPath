// Sistema Londres: 1.d4 y 2.Bf4, casi contra cualquier cosa.

import type { OpeningData } from '../tree'

const TRUNK = 'd4 d5 Bf4'

export const londres: OpeningData = {
  id: 'londres',
  name: 'Sistema Londres',
  side: 'w',
  summary:
    'Un sistema más que una apertura: las blancas colocan sus piezas casi siempre igual (d4, Bf4, e3, Nf3, c3, Bd3). Ideal para empezar: pocas jugadas que memorizar y planes claros.',
  lines: [
    {
      name: 'Esquema clásico',
      moves: `${TRUNK} Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3`,
      plan: 'Enroca y lleva el caballo a e5 apoyado por f4 si hace falta. Con Qe2 y e4 abres el centro cuando tus piezas estén listas. Tus alfiles de d3 y g3 apuntan al flanco de rey negro.',
    },
    {
      name: 'Contraataque con …c5 y …Qb6',
      moves: `${TRUNK} c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2`,
      plan: 'Las negras han ganado espacio en el flanco de dama, pero su peón de c4 puede ser un blanco. Juega Nf3, Nbd2, Be2 y prepara e4 para abrir el centro, donde el rey negro aún no está seguro.',
    },
    {
      name: 'Contra el esquema indio',
      moves: `d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 c5 c3`,
      plan: 'Contra el fianchetto negro, mantén el centro sólido (c3 y d4). Enroca, juega Nbd2 y prepara e4 o Bh2 si las negras amenazan …Nh5. h3 deja una casilla de retirada al alfil.',
    },
  ],
  notes: {
    d4: { comment: 'Ocupa el centro.' },
    [TRUNK]: {
      name: 'Sistema Londres',
      comment: 'El alfil sale antes de jugar e3, para que no quede encerrado detrás de los peones.',
    },
    [`${TRUNK} Nf6 e3`]: { comment: 'Refuerza d4 y abre camino al alfil de f1.' },
    [`${TRUNK} Nf6 e3 e6 Nf3 c5 c3`]: {
      comment: 'La «pirámide» c3–d4–e3: un centro de peones muy difícil de romper.',
    },
    [`${TRUNK} Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2`]: {
      comment: 'El caballo va a d2 para apoyar e4 y no tapar el peón de c3.',
    },
    [`${TRUNK} Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3`]: {
      comment: 'No cambies alfiles: retirarte a g3 conserva tu pieza buena.',
    },
    [`${TRUNK} c5`]: { comment: 'Las negras atacan d4 en seguida, antes de que se instale e3.' },
    [`${TRUNK} c5 e3 Nc6 c3 Qb6`]: {
      comment: 'La dama ataca b2, que el alfil de f4 ha dejado sin defensa.',
    },
    [`${TRUNK} c5 e3 Nc6 c3 Qb6 Qb3`]: {
      comment: 'Defiende b2 y ofrece cambiar damas: menos ataque para las negras.',
    },
    'd4 Nf6': { comment: 'Las negras no ocupan el centro con un peón todavía.' },
    'd4 Nf6 Bf4': { comment: 'El mismo sistema: el alfil sale primero.' },
    'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3': {
      comment: 'Casilla de retirada para el alfil: si …Nh5, Bh2 y lo conservas.',
    },
  },
}
