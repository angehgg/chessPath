// Defensa Caro-Kann: 1.e4 c6

import type { OpeningData } from '../tree'

const TRUNK = 'e4 c6 d4 d5'

export const caroKann: OpeningData = {
  id: 'caro-kann',
  name: 'Defensa Caro-Kann',
  side: 'b',
  summary:
    'Una de las defensas más sólidas contra 1.e4. Como la Francesa, prepara …d5, pero sin encerrar el alfil de c8, que sale antes de jugar …e6.',
  lines: [
    {
      name: 'Variante Clásica',
      moves: `${TRUNK} Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3`,
      plan: 'Posición muy sólida y sin debilidades. Juega …e6, …Ngf6, …Be7 o …Qc7 y enroca, a menudo largo. Más tarde, …c5 abre el centro y libera tu juego.',
    },
    {
      name: 'Variante del Avance',
      moves: `${TRUNK} e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7`,
      plan: 'Tu alfil ya está fuera de la cadena de peones. Ataca el centro con …c5 y …Nc6, y el caballo de e7 puede ir a f5 o c6. Si la posición se abre, tu desarrollo será mejor.',
    },
    {
      name: 'Variante del Cambio',
      moves: `${TRUNK} exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7 Nd2 e6`,
      plan: 'Estructura simétrica. Las blancas buscan jugar en el flanco de rey; tú, en el de dama: …Bd6 para cambiar el alfil de f4, …O-O y luego …Rab8 y …b5–b4 (el ataque de minorías).',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 c6': {
      name: 'Defensa Caro-Kann',
      comment: 'Prepara …d5 para que, si las blancas cambian, puedas retomar con un peón.',
    },
    [TRUNK]: { comment: 'Ataca e4. Ahora las blancas deben decidir.' },
    [`${TRUNK} Nc3 dxe4`]: { comment: 'Cambias en el centro para sacar el alfil.' },
    [`${TRUNK} Nc3 dxe4 Nxe4 Bf5`]: {
      comment: 'El alfil sale antes de …e6: la gran idea de la Caro-Kann.',
    },
    [`${TRUNK} Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6`]: { comment: 'El alfil se retira, a salvo.' },
    [`${TRUNK} Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6`]: {
      comment: 'Deja la casilla h7 al alfil, para que h5 no lo atrape.',
    },
    [`${TRUNK} e5`]: { comment: 'Las blancas ganan espacio y cierran el centro.' },
    [`${TRUNK} e5 Bf5`]: { comment: 'El alfil sale antes de cerrar la cadena con …e6.' },
    [`${TRUNK} e5 Bf5 Nf3 e6 Be2 c5`]: {
      comment: 'Ataca d4, la base de la cadena de peones blanca.',
    },
    [`${TRUNK} exd5 cxd5`]: { comment: 'La columna c queda semiabierta para ti.' },
    [`${TRUNK} exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4`]: {
      comment: 'El alfil sale activo antes de jugar …e6.',
    },
  },
}
