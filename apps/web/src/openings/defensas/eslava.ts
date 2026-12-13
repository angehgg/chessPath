// Defensa Eslava: 1.d4 d5 2.c4 c6

import type { OpeningData } from '../tree'

const TRUNK = 'd4 d5 c4 c6'
const MAIN = `${TRUNK} Nf3 Nf6 Nc3`

export const eslava: OpeningData = {
  id: 'eslava',
  name: 'Defensa Eslava',
  alias: 'Slav Defense',
  side: 'b',
  summary:
    'La respuesta más sólida al Gambito de Dama. Las negras defienden d5 con el peón de c y dejan libre el alfil de c8, que sale a f5 o g4 antes de jugar …e6.',
  lines: [
    {
      name: 'Variante principal',
      moves: `${MAIN} dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O`,
      plan: 'Desarrollo completo y sin debilidades. Juega …Nbd7 y …Qe7 y prepara …e5 o …c5 para liberar el centro. Si las blancas juegan Nh4 contra tu alfil, retíralo a g6.',
    },
    {
      name: 'Variante del Cambio',
      moves: `${TRUNK} cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 Nf3 e6`,
      plan: 'Posición simétrica. Las torres irán a la columna c, la única abierta: juega …Be7, …O-O y …Rc8. Copiar a las blancas funciona bien, pero vigila las amenazas como Qb3 o Bb5.',
    },
    {
      name: 'Semieslava (Merano)',
      moves: `${MAIN} e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 Bb7`,
      plan: 'Has ganado espacio en el flanco de dama con tiempo. Juega …a6 y …c5 para atacar el centro blanco; tu alfil de b7 será muy fuerte cuando se abra la gran diagonal.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 d5': { comment: 'Impides e4 ocupando tú también el centro.' },
    'd4 d5 c4': { name: 'Gambito de Dama', comment: 'Las blancas atacan tu peón de d5.' },
    [TRUNK]: {
      name: 'Defensa Eslava',
      comment: 'Defiende d5 con un peón sin encerrar el alfil de c8.',
    },
    [`${MAIN} dxc4`]: {
      comment: 'Ahora sí tomas el peón, amenazando defenderlo con …b5.',
    },
    [`${MAIN} dxc4 a4 Bf5`]: { comment: 'El alfil sale antes de …e6: la idea de la Eslava.' },
    [`${MAIN} dxc4 a4 Bf5 e3 e6 Bxc4 Bb4`]: {
      comment: 'Clava el caballo de c3 y controla e4.',
    },
    [`${TRUNK} cxd5 cxd5`]: { comment: 'Simetría: la columna c queda abierta.' },
    [`${MAIN} e6`]: {
      name: 'Semieslava',
      comment: 'Ahora el alfil de c8 se queda dentro, a cambio de un centro muy sólido.',
    },
    [`${MAIN} e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5`]: {
      comment: 'Ganas espacio con tiempo atacando al alfil.',
    },
  },
}
